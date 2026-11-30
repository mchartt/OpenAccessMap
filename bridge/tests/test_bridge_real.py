"""Test del ponte contro il backend REALE (OTP + ORS + Nominatim veri, nessun mock). ADR-006.

Prerequisito: `ops/dev-up.sh` (OTP su :8080). Il backend gira in processo, come in produzione.
Uso:  <venv>/bin/python -m unittest bridge.tests.test_bridge_real -v
Copre le condizioni di chiusura dell'incremento 1 (`docs/architettura.md` §11-bis).
"""
from __future__ import annotations

import os
import random
import tempfile
import threading
import time
import unittest
from pathlib import Path

os.environ.setdefault("ORS_API_KEY", "proxy-injected")
os.environ.setdefault("OTP_URL", "http://localhost:8080/otp/transmodel/v3")
os.environ["DATABASE_PATH"] = str(Path(tempfile.mkdtemp(prefix="oam-bridge-")) / "test.db")
os.environ["OAM_ENV"] = "development"
os.environ.setdefault("FLASK_SECRET_KEY", "test-only")

from werkzeug.test import Client  # noqa: E402

from bridge import wsgi  # noqa: E402

DISPATCHER = wsgi.create_app()
BACKEND = DISPATCHER.backend
H = {"X-OAM-Client": "1"}

# Punti dell'esempio 5 del backend (zona Baracca -> zona Ortomercato), con mezzi.
FORM = {
    "from_mode": "manual", "from_lat": "45.4667204", "from_lon": "9.1653304",
    "to_mode": "manual", "to_lat": "45.453304", "to_lon": "9.2305929",
    "wheelchair": "on", "speed": "5",
}


EXTERNAL_RETRY_WAITS_S = (20, 40, 60)


def post_route(tc: unittest.TestCase, client: Client, form: dict):
    """POST /route ripetuto se il servizio esterno ORS è al limite (ADR-006: segnalato a parte,
    non come difetto del ponte). Dopo l'ultimo tentativo il test viene SALTATO con il motivo."""
    for wait in (*EXTERNAL_RETRY_WAITS_S, None):
        r = client.post("/api/v1/route", headers=H, data=form)
        body = r.get_json() or {}
        if body.get("error", {}).get("code") != "walk_service_unavailable":
            return r
        if wait is None:
            tc.skipTest("servizio esterno ORS non disponibile (limite di richieste del piano gratuito)")
        time.sleep(wait)
    return r


def _client() -> Client:
    return Client(DISPATCHER)


def _signup(c: Client) -> str:
    name = f"brg{random.randint(10**6, 10**7)}"
    r = c.post("/api/v1/signup", headers=H,
               data={"username": name, "email": f"{name}@example.org", "password": "Bridge-12345"})
    assert r.status_code == 201, (r.status_code, r.get_data(as_text=True))
    return name


def check_route_invariants(tc: unittest.TestCase, data: dict) -> None:
    tc.assertEqual(data["schema"], 1)
    tc.assertFalse(data["degraded"], "registrazione incompleta: risposta degradata")
    tc.assertTrue(data["legs"])
    tc.assertTrue(data["classicHtml"].lstrip().startswith("<!DOCTYPE html>"))
    for i, leg in enumerate(data["legs"]):
        tc.assertIn(leg["kind"], ("walk", "transit"))
        tc.assertGreaterEqual(len(leg["geometry"]), 2, f"tappa {i} senza geometria")
        tc.assertRegex(leg["startTime"], r"^\d{2}:\d{2}$")
        if leg["kind"] == "transit":
            tc.assertTrue(leg["line"])
            tc.assertEqual([s["role"] for s in leg["stops"]], ["board", "alight"])
            tc.assertTrue(all(s["status"] == "unavailable" for s in leg["stops"]))
    for el in data["elements"]:
        tc.assertIn(el["kind"], ("obstacle", "facilitator", "service"))
        tc.assertTrue(-90 <= el["lat"] <= 90 and -180 <= el["lon"] <= 180)
        tc.assertEqual(data["legs"][el["legIndex"]]["kind"], "walk")


class Guard(unittest.TestCase):
    def test_post_without_header_is_rejected(self):
        c = _client()
        r = c.post("/api/v1/login", data={"username": "x", "password": "y"})
        self.assertEqual(r.status_code, 403)
        self.assertEqual(r.get_json()["error"]["code"], "client_header_required")

    def test_post_with_header_reaches_view(self):
        r = _client().post("/api/v1/login", headers=H, data={"username": "nessuno-xyz", "password": "y"})
        self.assertEqual(r.status_code, 401)
        self.assertEqual(r.get_json()["error"]["code"], "invalid_credentials")

    def test_cross_origin_rejected(self):
        r = _client().post("/api/v1/login", headers={**H, "Origin": "https://evil.example"}, data={})
        self.assertEqual(r.status_code, 403)

    def test_public_origin_accepted_behind_proxy(self):
        """Dietro un proxy che riscrive Host, l'origine pubblica configurata è accettata (rilievo 6)."""
        from bridge import api
        old = api.PUBLIC_ORIGINS
        api.PUBLIC_ORIGINS = frozenset({"oam.example.org"})
        try:
            r = _client().get("/api/v1/session", headers={**H, "Origin": "https://oam.example.org"})
            self.assertEqual(r.status_code, 200)
            r = _client().get("/api/v1/session", headers={**H, "Origin": "https://altro.example"})
            self.assertEqual(r.status_code, 403)
        finally:
            api.PUBLIC_ORIGINS = old

    def test_unexpected_exception_is_json(self):
        """Un'eccezione nel ponte risponde col corpo d'errore dichiarato, mai HTML (rilievo minore)."""
        from bridge import api
        orig = api.route_payload
        api.route_payload = lambda *a, **k: (_ for _ in ()).throw(TypeError("boom"))
        try:
            r = _client().get("/api/v1/examples/3", headers=H)
            self.assertEqual(r.status_code, 500)
            self.assertEqual(r.get_json(), {"error": {"code": "unknown", "retryable": True}})
        finally:
            api.route_payload = orig

    def test_health_is_cached(self):
        from bridge import api
        calls = []
        orig = api._ping_otp
        api._ping_otp = lambda: calls.append(1) or True
        api._otp_cache.update(at=0.0, ok=False)
        try:
            for _ in range(3):
                _client().get("/api/v1/health")
            self.assertEqual(len(calls), 1)
        finally:
            api._ping_otp = orig
            api._otp_cache.update(at=0.0, ok=False)

    def test_health(self):
        r = _client().get("/api/v1/health")
        self.assertEqual(r.status_code, 200)
        self.assertTrue(r.get_json()["otp"])


class Account(unittest.TestCase):
    def test_signup_logs_in_and_classic_shares_session(self):
        c = _client()
        name = _signup(c)
        self.assertEqual(c.get("/api/v1/session", headers=H).get_json()["user"]["username"], name)
        # /classic montato con prefisso: stessa sessione, link con prefisso
        r = c.get("/classic/dashboard")
        self.assertEqual(r.status_code, 200)
        page = r.get_data(as_text=True)
        self.assertIn(name, page)
        self.assertIn("/classic/static/style.css", page)
        # nessun flash del ponte ricompare in /classic
        self.assertNotIn("Benvenuto", page)
        self.assertEqual(c.post("/api/v1/logout", headers=H).status_code, 204)
        self.assertIsNone(c.get("/api/v1/session", headers=H).get_json()["user"])

    def test_duplicate_username(self):
        c = _client()
        name = _signup(c)
        r = _client().post("/api/v1/signup", headers=H,
                           data={"username": name, "email": f"altro{name}@example.org", "password": "Bridge-12345"})
        self.assertEqual((r.status_code, r.get_json()["error"]["code"]), (409, "username_taken"))

    def test_classic_root_redirects_inside_prefix(self):
        r = _client().get("/classic/")
        self.assertEqual(r.status_code, 302)
        self.assertTrue(r.headers["Location"].endswith("/classic/login"))


class Route(unittest.TestCase):
    def test_no_session(self):
        r = _client().post("/api/v1/route", headers=H, data=FORM)
        self.assertEqual((r.status_code, r.get_json()["error"]["code"]), (401, "session_expired"))

    def test_route_and_favourite_saved_even_on_error(self):
        c = _client()
        _signup(c)
        r = post_route(self, c, {**FORM, "save_to": "on", "to_label": "Ortomercato"})
        self.assertEqual(r.status_code, 200, r.get_data(as_text=True)[:300])
        data = r.get_json()
        check_route_invariants(self, data)
        self.assertEqual(data["query"]["speedKmh"], 5.0)
        self.assertTrue(data["query"]["wheelchair"])
        self.assertTrue(data["query"]["publicTransport"])
        favs = c.get("/api/v1/favourites", headers=H).get_json()["favourites"]
        self.assertEqual([f["label"] for f in favs], ["Ortomercato"])
        # stessa etichetta: avviso non bloccante, il calcolo prosegue
        r = post_route(self, c, {**FORM, "save_to": "on", "to_label": "Ortomercato"})
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.get_json()["warnings"], ["favourite_label_taken_to"])
        # errore classificato (punto fuori Milano), preferito salvato comunque
        r = c.post("/api/v1/route", headers=H,
                   data={**FORM, "from_lat": "41.9", "from_lon": "12.49", "save_from": "on", "from_label": "Roma"})
        self.assertEqual(r.status_code, 422)
        self.assertIn(r.get_json()["error"]["code"], ("no_transit_route", "no_walk_route", "route_invalid"))
        self.assertNotIn("Traceback", r.get_data(as_text=True))
        favs = c.get("/api/v1/favourites", headers=H).get_json()["favourites"]
        self.assertIn("Roma", [f["label"] for f in favs])

    def test_missing_point(self):
        c = _client()
        _signup(c)
        r = c.post("/api/v1/route", headers=H, data={**FORM, "from_lat": ""})
        self.assertEqual((r.status_code, r.get_json()["error"]["code"]), (422, "from_missing"))

    def test_concurrent_routes_get_their_own_data(self):
        """Due calcoli in parallelo ricevono ciascuno i propri dati (ADR-002 regola 1)."""
        a, b = _client(), _client()
        _signup(a)
        _signup(b)
        form_b = {**FORM, "on_foot": "on", "from_lat": "45.4636319", "from_lon": "9.1830183",
                  "to_lat": "45.462278", "to_lon": "9.1861004", "speed": "3"}
        out: dict = {}

        def run(key, client, form):
            try:
                out[key] = post_route(self, client, form)
            except unittest.SkipTest:
                pass

        threads = [threading.Thread(target=run, args=("a", a, FORM)), threading.Thread(target=run, args=("b", b, form_b))]
        [t.start() for t in threads]
        [t.join(400) for t in threads]
        if set(out) != {"a", "b"}:
            self.skipTest("servizio esterno ORS non disponibile durante il test di concorrenza")
        da, db = out["a"].get_json(), out["b"].get_json()
        check_route_invariants(self, da)
        check_route_invariants(self, db)
        self.assertEqual(da["query"]["from"]["lat"], 45.4667204)
        self.assertEqual(db["query"]["from"]["lat"], 45.4636319)
        self.assertEqual(db["query"]["speedKmh"], 3.0)
        self.assertFalse(db["query"]["publicTransport"])
        self.assertTrue(all(leg["kind"] == "walk" for leg in db["legs"]))
        # la geometria di B parte vicino al punto di B, non a quello di A
        start_b = db["legs"][0]["geometry"][0]
        self.assertLess(abs(start_b[0] - 45.4636319) + abs(start_b[1] - 9.1830183), 0.01)


class Examples(unittest.TestCase):
    def test_all_six_examples_respect_recording_invariants(self):
        c = _client()
        for i in range(1, 7):
            with self.subTest(example=i):
                r = c.get(f"/api/v1/examples/{i}", headers=H)
                self.assertEqual(r.status_code, 200, r.get_data(as_text=True)[:300])
                data = r.get_json()
                check_route_invariants(self, data)
                self.assertEqual(data["exampleId"], i)
                self.assertEqual(data["query"]["speedKmh"], 1.0 if i == 2 else 5.0)
                self.assertEqual(data["query"]["publicTransport"], i not in (3, 6))

    def test_unknown_example(self):
        self.assertEqual(_client().get("/api/v1/examples/9", headers=H).status_code, 404)


if __name__ == "__main__":
    unittest.main()
