#!/usr/bin/env python3
"""
Estrae il "contratto" implicito ed esplicito tra backend e frontend di OpenAccessMap
leggendo il codice sorgente del backend in modo statico (AST + regex sui template).

Non importa e non esegue il backend: funziona anche se le dipendenze mancano.

Uso:
    python3 ops/contract_snapshot.py                 # stampa JSON su stdout
    python3 ops/contract_snapshot.py --write PATH    # scrive JSON (deterministico, ordinato)
    python3 ops/contract_snapshot.py --diff PATH     # confronta col file di riferimento, exit 1 se cambia

Cosa estrae (tutto ciò da cui dipende un frontend):
  - rotte Flask: path, metodi, funzione, template renderizzati, redirect, jsonify
  - campi letti da request.form / request.args per ogni rotta
  - variabili di contesto passate a render_template
  - chiavi session usate
  - chiavi dei dict prodotti per il frontend (resultData, geocode, inputQueryVars)
  - variabili d'ambiente lette
  - schema SQLite (tabelle e colonne)
  - categorie dei messaggi flash
  - per ogni template: blocchi, variabili usate, url_for, campi form (name=), id DOM, chiamate fetch
  - asset statici e CDN esterni referenziati
"""
from __future__ import annotations

import argparse
import ast
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "app"


def _const(node):
    if isinstance(node, ast.Constant):
        return node.value
    if isinstance(node, ast.JoinedStr):  # f-string: ricostruisce lo schema con {}
        parts = []
        for v in node.values:
            if isinstance(v, ast.Constant):
                parts.append(str(v.value))
            else:
                parts.append("{" + ast.unparse(v.value) + "}")
        return "".join(parts)
    return None


def _call_name(node: ast.Call) -> str:
    try:
        return ast.unparse(node.func)
    except Exception:
        return ""


def analyse_python(path: Path) -> dict:
    src = path.read_text(encoding="utf-8")
    tree = ast.parse(src)
    out = {"routes": [], "env": set(), "session_keys": set(), "flash_categories": set(), "functions": set(),
           "request_fields_anywhere": set()}

    for node in ast.walk(tree):
        if isinstance(node, ast.Call):
            name = _call_name(node)
            if name in ("os.getenv", "os.environ.get") and node.args:
                v = _const(node.args[0])
                if v:
                    out["env"].add(v)
            if name in ("request.form.get", "request.args.get") and node.args:
                v = _const(node.args[0])
                if v:
                    out["request_fields_anywhere"].add(f"{name.split('.')[1]}:{v}")
            if name == "flash" and len(node.args) > 1:
                v = _const(node.args[1])
                if v:
                    out["flash_categories"].add(v)
        if isinstance(node, ast.Subscript) and ast.unparse(node.value) == "session":
            v = _const(node.slice)
            if v:
                out["session_keys"].add(v)
        if isinstance(node, ast.Call) and _call_name(node) == "session.get" and node.args:
            v = _const(node.args[0])
            if v:
                out["session_keys"].add(v)
        if isinstance(node, ast.FunctionDef) and not node.name.startswith("_"):
            args = [a.arg for a in node.args.args]
            out["functions"].add(f"{node.name}({', '.join(args)})")

    for fn in [n for n in tree.body if isinstance(n, ast.FunctionDef)]:
        for dec in fn.decorator_list:
            if isinstance(dec, ast.Call) and _call_name(dec).endswith(".route"):
                route = {
                    "path": _const(dec.args[0]) if dec.args else None,
                    "methods": ["GET"],
                    "endpoint": fn.name,
                    "form_fields": set(),
                    "args": set(),
                    "templates": {},
                    "redirects": set(),
                    "json": False,
                }
                for kw in dec.keywords:
                    if kw.arg == "methods":
                        route["methods"] = sorted(_const(e) for e in kw.value.elts)
                for n in ast.walk(fn):
                    if not isinstance(n, ast.Call):
                        continue
                    cname = _call_name(n)
                    if cname.startswith("request.form.get") and n.args:
                        route["form_fields"].add(_const(n.args[0]))
                    elif cname.startswith("request.args.get") and n.args:
                        route["args"].add(_const(n.args[0]))
                    elif cname == "render_template" and n.args:
                        tpl = _const(n.args[0])
                        ctx = route["templates"].setdefault(tpl, set())
                        for kw in n.keywords:
                            if kw.arg:
                                ctx.add(kw.arg)
                                if isinstance(kw.value, ast.Dict):
                                    for k in kw.value.keys:
                                        kv = _const(k) if k is not None else None
                                        if kv:
                                            ctx.add(f"{kw.arg}.{kv}")
                    elif cname == "url_for" and n.args:
                        route["redirects"].add(_const(n.args[0]))
                    elif cname == "jsonify":
                        route["json"] = True
                        for a in n.args:
                            if isinstance(a, ast.Dict):
                                route.setdefault("json_keys", set()).update(
                                    _const(k) for k in a.keys if k is not None
                                )
                # dict letterali appesi in liste (es. results.append({...})) dentro la rotta
                for n in ast.walk(fn):
                    if isinstance(n, ast.Call) and _call_name(n).endswith(".append") and n.args and isinstance(n.args[0], ast.Dict):
                        route.setdefault("json_item_keys", set()).update(
                            _const(k) for k in n.args[0].keys if k is not None
                        )
                out["routes"].append(route)
    return out


def dict_keys_appended(path: Path, func_name: str) -> list[list[str]]:
    """Chiavi dei dict passati a .append() dentro una funzione (es. resultData)."""
    if not path.exists():
        return [["FILE MANCANTE: " + path.name]]
    tree = ast.parse(path.read_text(encoding="utf-8"))
    shapes = []
    for fn in ast.walk(tree):
        if isinstance(fn, ast.FunctionDef) and fn.name == func_name:
            for n in ast.walk(fn):
                if isinstance(n, ast.Call) and _call_name(n).endswith(".append") and n.args and isinstance(n.args[0], ast.Dict):
                    shapes.append(sorted(_const(k) for k in n.args[0].keys if k is not None))
    return sorted(shapes)


def returned_dict_keys(path: Path, func_name: str) -> list[str]:
    if not path.exists():
        return ["FILE MANCANTE: " + path.name]
    tree = ast.parse(path.read_text(encoding="utf-8"))
    for fn in ast.walk(tree):
        if isinstance(fn, ast.FunctionDef) and fn.name == func_name:
            for n in ast.walk(fn):
                if isinstance(n, ast.Return) and isinstance(n.value, ast.Dict):
                    return sorted(_const(k) for k in n.value.keys if k is not None)
    return []


def analyse_sql(path: Path) -> dict:
    if not path.exists():
        return {"FILE MANCANTE": [path.name]}
    src = path.read_text(encoding="utf-8")
    tables = {}
    for m in re.finditer(r"CREATE TABLE IF NOT EXISTS (\w+)\s*\((.*?)\);", src, re.S):
        cols = []
        for line in m.group(2).splitlines():
            line = line.strip().rstrip(",")
            mm = re.match(r"(\w+)\s+(INTEGER|TEXT|REAL|BLOB|NUMERIC)", line)
            if mm:
                cols.append(f"{mm.group(1)}:{mm.group(2)}")
        tables[m.group(1)] = cols
    return tables


TPL_PATTERNS = {
    "blocks": r"{%\s*block\s+(\w+)",
    "extends": r"{%\s*extends\s+\"([^\"]+)\"",
    "url_for": r"url_for\(\s*'([^']+)'",
    "form_names": r"\bname=\"([^\"]+)\"",
    "dom_ids": r"\bid=\"([^\"]+)\"",
    "fetch": r"fetch\(\s*[`'\"]([^`'\"?$]+)",
    "external_hosts": r"https?://([a-zA-Z0-9.-]+)",
    "jinja_vars": r"{{\s*([a-zA-Z_][\w]*)",
    "jinja_loops": r"{%\s*for\s+\w+\s+in\s+([\w.]+)",
    "subscript_keys": r"\[\s*\"(\w+)\"\s*\]",
}


def analyse_template(path: Path) -> dict:
    src = path.read_text(encoding="utf-8")
    res = {}
    for k, pat in TPL_PATTERNS.items():
        vals = sorted(set(re.findall(pat, src)))
        if k == "jinja_vars":
            vals = [v for v in vals if v not in {"url_for", "loop", "get_flashed_messages", "message", "category"}]
        res[k] = vals
    # attributi dot usati sui loop item (es. fav.label)
    res["attr_access"] = sorted(set(re.findall(r"{{\s*(\w+\.\w+)", src)))
    return res


def to_jsonable(o):
    if isinstance(o, set):
        return sorted(x for x in o if x is not None)
    if isinstance(o, dict):
        return {k: to_jsonable(v) for k, v in sorted(o.items(), key=lambda kv: str(kv[0]))}
    if isinstance(o, list):
        return [to_jsonable(x) for x in o]
    return o


def build() -> dict:
    py_files = sorted(p for p in APP.rglob("*.py") if "__pycache__" not in p.parts)
    contract = {"routes": [], "env": set(), "session_keys": set(), "flash_categories": set(), "python_api": {},
                "request_fields_anywhere": set()}
    for f in py_files:
        a = analyse_python(f)
        contract["routes"] += a["routes"]
        contract["env"] |= a["env"]
        contract["session_keys"] |= a["session_keys"]
        contract["flash_categories"] |= a["flash_categories"]
        contract["request_fields_anywhere"] |= {f"{f.name}:{x}" for x in a["request_fields_anywhere"]}
        if f.name in {"router.py", "maps.py", "OTP_routing.py", "ORS_routing.py", "ORS_utility.py", "database.py"}:
            contract["python_api"][str(f.relative_to(ROOT))] = a["functions"]
    contract["routes"].sort(key=lambda r: r["path"] or "")

    contract["data_shapes"] = {
        "resultData_items (router.generateOutputDataForThePathSummary)": dict_keys_appended(
            APP / "router.py", "generateOutputDataForThePathSummary"
        ),
        "walk_leg (router.extractWalkLegData)": returned_dict_keys(APP / "router.py", "extractWalkLegData"),
        "transit_leg (router.extractTransitLegData)": returned_dict_keys(APP / "router.py", "extractTransitLegData"),
    }
    contract["db_schema"] = analyse_sql(APP / "DB" / "init_db.py")
    contract["templates"] = {
        str(p.relative_to(APP)): analyse_template(p) for p in sorted((APP / "templates").glob("*.html"))
    }
    contract["static"] = sorted(str(p.relative_to(APP)) for p in (APP / "static").rglob("*") if p.is_file())
    contract["icons"] = sorted(p.name for p in (APP / "templates" / "icons").glob("*.svg"))
    # host esterni referenziati dal codice python (CDN folium esclusi: vedi docs)
    hosts = set()
    for f in py_files:
        hosts |= set(re.findall(r"https?://([a-zA-Z0-9.-]+)", f.read_text(encoding="utf-8")))
    contract["external_hosts_python"] = hosts
    # testi dei flash (il ponte li classifica) e punti in cui si crea la mappa (il ponte la registra)
    flash_texts, map_sites = set(), set()
    for f in py_files:
        tree = ast.parse(f.read_text(encoding="utf-8"))
        for n in ast.walk(tree):
            if isinstance(n, ast.Call):
                name = _call_name(n)
                if name == "flash" and n.args:
                    t = _const(n.args[0])
                    if t:
                        flash_texts.add(f"{f.name}: {t.split(chr(10))[0][:120]}")
                if name in ("maps.Map", "Map"):
                    map_sites.add(f"{f.relative_to(ROOT)}: {name}()")
            if isinstance(n, ast.Raise) and n.exc is not None and isinstance(n.exc, ast.Call) and n.exc.args:
                t = _const(n.exc.args[0])
                if t and _call_name(n.exc) == "RuntimeError":
                    flash_texts.add(f"{f.name}: RuntimeError: {t[:120]}")
            if isinstance(n, (ast.Import, ast.ImportFrom)):
                for a in n.names:
                    if a.name == "Map" or (isinstance(n, ast.Import) and a.name == "maps"):
                        map_sites.add(f"{f.relative_to(ROOT)}: import {getattr(n, 'module', None) or ''}{'.' if getattr(n, 'module', None) else ''}{a.name}")
    contract["flash_and_error_texts"] = flash_texts
    contract["map_creation_sites"] = map_sites
    req = (APP / "requirements.txt").read_text(encoding="utf-8").split()
    contract["python_requirements"] = sorted(req)
    return to_jsonable(contract)


def flatten(d, prefix=""):
    items = {}
    if isinstance(d, dict):
        for k, v in d.items():
            items.update(flatten(v, f"{prefix}/{k}"))
    elif isinstance(d, list) and d and all(isinstance(x, dict) and "path" in x for x in d):
        for x in d:
            items.update(flatten(x, f"{prefix}[{x.get('path')}]"))
    elif isinstance(d, list):
        for x in d:
            items[f"{prefix} = {json.dumps(x, ensure_ascii=False)}"] = True
    else:
        items[f"{prefix} = {json.dumps(d, ensure_ascii=False)}"] = True
    return items


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--write")
    ap.add_argument("--diff")
    a = ap.parse_args()
    current = build()
    if a.write:
        Path(a.write).parent.mkdir(parents=True, exist_ok=True)
        Path(a.write).write_text(json.dumps(current, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Contratto scritto in {a.write}")
        return 0
    if a.diff:
        ref = json.loads(Path(a.diff).read_text(encoding="utf-8"))
        f_ref, f_cur = flatten(ref), flatten(current)
        removed = sorted(set(f_ref) - set(f_cur))
        added = sorted(set(f_cur) - set(f_ref))
        if not removed and not added:
            print("CONTRATTO INVARIATO")
            return 0
        print("CONTRATTO CAMBIATO")
        for r in removed:
            print(f"  - {r}")
        for r in added:
            print(f"  + {r}")
        print("\nRighe '-' = qualcosa da cui il frontend potrebbe dipendere e che non esiste più (rischio rottura).")
        print("Righe '+' = novità del backend da valutare per l'interfaccia.")
        return 1
    json.dump(current, sys.stdout, indent=2, ensure_ascii=False)
    print()
    return 0


if __name__ == "__main__":
    sys.exit(main())
