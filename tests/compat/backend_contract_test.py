#!/usr/bin/env python3
"""
Test di compatibilità a livello HTTP contro il backend REALE in esecuzione (niente mock).
Verifica il contratto da cui dipende qualsiasi frontend, indipendentemente dal markup:
  1. registrazione (POST /signup) e login (POST /login) con sessione cookie
  2. /api/geocode?q=...  -> lista di {label, lat, lon}
  3. POST /dashboard con i campi del form -> pagina risultato con mappa (iframe srcdoc) e tabella segmenti
  4. preferito salvato e restituito
  5. /debug-route?path_id=N -> risultato senza login
  6. logout

Uso: OAM_URL=http://localhost:5000 python3 tests/compat/backend_contract_test.py
Esce con codice 1 al primo fallimento, stampando cosa si è rotto.
"""
import os
import random
import re
import sys
import time

import requests

BASE = os.getenv("OAM_URL", "http://localhost:5000")
results = []


def check(name, cond, detail=""):
    results.append((name, bool(cond), detail))
    print(("OK   " if cond else "FAIL ") + name + (f"  [{detail}]" if detail and not cond else ""))
    if not cond:
        summary()
        sys.exit(1)


def summary():
    ok = sum(1 for _, c, _ in results if c)
    print(f"\n{ok}/{len(results)} controlli superati")


def geocode(s, q, tries=3):
    for i in range(tries):
        r = s.get(f"{BASE}/api/geocode", params={"q": q}, timeout=30)
        if r.status_code == 200:
            return r
        time.sleep(2 * (i + 1))  # Nominatim a volte risponde con errori transitori
    return r


def main():
    s = requests.Session()
    u = f"compat{random.randint(10000, 99999)}"
    pw = "Compat-Test-123"

    r = s.get(f"{BASE}/", allow_redirects=False)
    check("GET / redirige a /login se anonimo", r.status_code in (301, 302) and "/login" in r.headers.get("Location", ""))

    r = s.post(f"{BASE}/signup", data={"username": u, "email": f"{u}@example.org", "password": pw,
                                       "mobility_problem": "Motoria"}, allow_redirects=False)
    check("POST /signup crea utente e redirige a /login", r.status_code == 302 and "/login" in r.headers.get("Location", ""),
          f"status={r.status_code}")

    r = s.post(f"{BASE}/login", data={"username": u, "password": pw}, allow_redirects=False)
    check("POST /login autentica e redirige a /dashboard", r.status_code == 302 and "/dashboard" in r.headers.get("Location", ""))

    r = s.get(f"{BASE}/dashboard")
    check("GET /dashboard autenticato = 200", r.status_code == 200)

    r = geocode(s, "Piazza Leonardo da Vinci 32 Milano")
    data = r.json() if r.headers.get("content-type", "").startswith("application/json") else None
    check("GET /api/geocode = lista JSON", r.status_code == 200 and isinstance(data, list) and len(data) > 0, r.text[:200])
    check("geocode item ha label/lat/lon", all(k in data[0] for k in ("label", "lat", "lon")), str(data[0]))
    origin = data[0]
    dest = geocode(s, "Piazza del Duomo Milano").json()[0]

    form = {
        "from_mode": "manual", "from_lat": origin["lat"], "from_lon": origin["lon"],
        "to_mode": "manual", "to_lat": dest["lat"], "to_lon": dest["lon"],
        "save_to": "on", "to_label": "Duomo-test",
        "wheelchair": "on", "speed": "5",
    }
    t0 = time.time()
    r = s.post(f"{BASE}/dashboard", data=form, timeout=240)
    dt = time.time() - t0
    html = r.text
    check("POST /dashboard calcola percorso (200)", r.status_code == 200, f"status={r.status_code}")
    check("risultato contiene mappa folium in iframe srcdoc", 'srcdoc="' in html and "leaflet" in html.lower(),
          re.sub(r"\s+", " ", html[html.find('class="flash'):][:300]))
    rows = re.findall(r"<tr>\s*<td>\d+</td>", html)
    check("risultato contiene tabella segmenti con >=1 riga", len(rows) >= 1)
    print(f"     tempo di calcolo percorso: {dt:.1f}s, segmenti: {len(rows)}")

    r = s.get(f"{BASE}/dashboard")
    check("preferito salvato compare in dashboard", "Duomo-test" in r.text)

    r = requests.get(f"{BASE}/debug-route", params={"path_id": 3}, timeout=240)
    check("GET /debug-route?path_id=3 (anonimo) restituisce risultato", r.status_code == 200 and 'srcdoc="' in r.text)

    r = s.get(f"{BASE}/logout", allow_redirects=False)
    check("GET /logout redirige a /login", r.status_code == 302)
    summary()


if __name__ == "__main__":
    main()
