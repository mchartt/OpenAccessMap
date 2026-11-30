#!/usr/bin/env python3
"""Registra risposte REALI del ponte /api/v1 come fixture per i test Vitest (ADR-006: niente dati
inventati). Richiede lo stack avviato (ops/dev-up.sh). Le fixture sono istantanee datate: il
backend calcola sull'ora corrente, quindi l'esito può cambiare a ogni registrazione.

Uso: <venv>/bin/python ops/record_fixtures.py frontend/tests/fixtures
"""
import json
import os
import random
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO))
os.environ.setdefault("ORS_API_KEY", "proxy-injected")
os.environ["DATABASE_PATH"] = str(Path(tempfile.mkdtemp(prefix="oam-fx-")) / "fx.db")
os.environ["OAM_ENV"] = "development"

from werkzeug.test import Client  # noqa: E402

from bridge import wsgi  # noqa: E402

H = {"X-OAM-Client": "1"}
CLASSIC_MAX = 400  # l'HTML folium (centinaia di KB) si tronca nelle fixture: basta il prefisso


def save(out: Path, name: str, status: int, body, note: str) -> None:
    if isinstance(body, dict) and isinstance(body.get("classicHtml"), str):
        body = {**body, "classicHtml": body["classicHtml"][:CLASSIC_MAX]}
    doc = {"recordedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"), "note": note,
           "status": status, "body": body}
    (out / f"{name}.json").write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n")
    print(f"{name}: {status}")


def main(out_dir: str) -> None:
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    c = Client(wsgi.create_app())
    for i in (3, 5):
        r = c.get(f"/api/v1/examples/{i}", headers=H)
        save(out, f"example-{i}", r.status_code, r.get_json(), f"GET /api/v1/examples/{i}")
    r = c.get("/api/v1/examples/9", headers=H)
    save(out, "example-not-found", r.status_code, r.get_json(), "GET /api/v1/examples/9")
    r = c.post("/api/v1/route", headers=H, data={})
    save(out, "route-session-expired", r.status_code, r.get_json(), "POST /api/v1/route senza sessione")
    name = f"fx{random.randint(10**6, 10**7)}"
    r = c.post("/api/v1/signup", headers=H, data={"username": name, "email": f"{name}@example.org", "password": "Fixture-1234"})
    save(out, "signup-created", r.status_code, {"user": {**r.get_json()["user"], "username": "utente"}}, "POST /api/v1/signup (username anonimizzato)")
    r = c.post("/api/v1/signup", headers=H, data={"username": name, "email": f"x{name}@example.org", "password": "Fixture-1234"})
    save(out, "signup-username-taken", r.status_code, r.get_json(), "POST /api/v1/signup con username già usato")
    r = c.post("/api/v1/route", headers=H, data={"from_mode": "manual", "from_lat": "", "from_lon": "", "to_mode": "manual",
                                                  "to_lat": "45.45", "to_lon": "9.2", "wheelchair": "on", "speed": "5"})
    save(out, "route-from-missing", r.status_code, r.get_json(), "POST /api/v1/route senza partenza")
    r = c.get("/api/v1/favourites", headers=H)
    save(out, "favourites-empty", r.status_code, r.get_json(), "GET /api/v1/favourites, utente nuovo")
    r = c.post("/api/v1/login", headers=H, data={"username": "nessuno-" + name, "password": "x"})
    save(out, "login-invalid", r.status_code, r.get_json(), "POST /api/v1/login con utente inesistente")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "frontend/tests/fixtures")
