"""Blueprint `/api/v1`: traduce le viste originali del backend in JSON (ADR-002).

Codici HTTP: 200/201/204 esito; 401 sessione assente o credenziali errate; 403 richiesta senza
`X-OAM-Client` o da altra origine; 409 username/email già usati; 422 errore del calcolo
classificato; 502 esempio fallito; 503 OTP non disponibile.
Corpo d'errore sempre `{"error": {"code", "retryable"}}`: il testo del backend va solo nel log.
"""
from __future__ import annotations

import logging
import os
import threading
import time
from typing import Any, Dict, Optional
from urllib.parse import urlsplit

import requests
from flask import Blueprint, Flask, current_app, jsonify, request, session

from . import API_VERSION
from .errors import BridgeError, classify_auth_error, classify_route_error, is_favourite_label_warning, safe_text
from .invoke import Outcome, run_view
from .serialize import favourite, route_payload

log = logging.getLogger("bridge.api")
bp = Blueprint("oam_bridge", __name__, url_prefix="/api/v1")

CLIENT_HEADER = "X-OAM-Client"
EXAMPLE_IDS = range(1, 7)
# Attesa massima della verifica di OTP. Sul piano gratuito di Render la CPU è ridotta e OTP può
# metterci più di 3 s a rispondere mentre calcola: lì si imposta OAM_OTP_PING_TIMEOUT=20.
OTP_PING_TIMEOUT_S = float(os.environ.get("OAM_OTP_PING_TIMEOUT", "3"))
OTP_CACHE_S = 5

# Origini pubbliche accettate oltre a quella della richiesta (rilievo 6 della revisione di metà
# fase 7): dietro un proxy che riscrive Host, l'origine vista dal browser non è `request.host`.
# Esempio: OAM_PUBLIC_ORIGINS="oam.example.org,www.oam.example.org"
PUBLIC_ORIGINS = frozenset(
    h.strip().lower() for h in os.environ.get("OAM_PUBLIC_ORIGINS", "").split(",") if h.strip()
)


def _error(code: str, status: int, retryable: bool = False, **extra: Any):
    body: Dict[str, Any] = {"error": {"code": code, "retryable": retryable, **extra}}
    return jsonify(body), status


def _from(err: BridgeError, status: int, **extra: Any):
    return _error(err.code, status, err.retryable, **extra)


def _user() -> Optional[Dict[str, Any]]:
    uid = session.get("user_id")
    return {"id": int(uid), "username": str(session.get("username") or "")} if uid else None


def _log_flashes(where: str, outcome: Outcome) -> None:
    for cat, msg in outcome.flashes:
        log.info("%s flash[%s]: %s", where, cat, safe_text(msg))


def _view(name: str):
    return current_app.view_functions[name]


@bp.before_request
def _guard():
    """CSRF (ADR-002 regola 6): intestazione obbligatoria + Origin della stessa origine."""
    if request.endpoint == "oam_bridge.health":
        return None
    if request.headers.get(CLIENT_HEADER) != "1":
        return _error("client_header_required", 403)
    origin = request.headers.get("Origin")
    if origin:
        netloc = urlsplit(origin).netloc.lower()
        if netloc != request.host.lower() and netloc not in PUBLIC_ORIGINS:
            return _error("cross_origin", 403)
    return None


@bp.errorhandler(Exception)
def _unexpected(exc: Exception):
    """Mai una pagina HTML d'errore dal ponte: corpo dichiarato, dettaglio solo nel log."""
    from werkzeug.exceptions import HTTPException

    if isinstance(exc, HTTPException):
        return _error("unknown", exc.code or 500, (exc.code or 500) >= 500)
    log.exception("eccezione imprevista nel ponte")
    return _error("unknown", 500, True)


@bp.after_request
def _no_store(resp):
    resp.headers["Cache-Control"] = "no-store"
    return resp


def _ping_otp() -> bool:
    import main  # modulo del backend, già importato da wsgi

    url = main.OTP_URL
    ping = url.split("/otp/")[0] + "/otp/" if "/otp/" in url else url
    try:
        return requests.get(ping, timeout=OTP_PING_TIMEOUT_S).status_code < 500
    except requests.RequestException:
        return False


_otp_cache = {"at": 0.0, "ok": False}
_otp_lock = threading.Lock()


def otp_ready() -> bool:
    """Stato di OTP con cache di qualche secondo: `/health` è pubblico e non deve moltiplicare
    le richieste verso OTP."""
    with _otp_lock:
        now = time.monotonic()
        if now - _otp_cache["at"] > OTP_CACHE_S:
            _otp_cache.update(at=now, ok=_ping_otp())
        return bool(_otp_cache["ok"])


# ---------------------------------------------------------------- stato

@bp.get("/health")
def health():
    ready = otp_ready()
    return jsonify({"api": API_VERSION, "backend": True, "otp": ready}), 200


@bp.get("/session")
def get_session():
    return jsonify({"user": _user()})


# ---------------------------------------------------------------- account

@bp.post("/login")
def login():
    outcome = run_view(_view("login"))
    _log_flashes("login", outcome)
    if outcome.redirect_to and _user():
        return jsonify({"user": _user()}), 200
    errors = outcome.errors()
    return _from(classify_auth_error(errors[-1]) if errors else BridgeError("unknown", True), 401)


@bp.post("/signup")
def signup():
    outcome = run_view(_view("signup"))
    _log_flashes("signup", outcome)
    if not outcome.redirect_to:
        errors = outcome.errors()
        err = classify_auth_error(errors[-1]) if errors else BridgeError("unknown", True)
        status = {"username_taken": 409, "email_taken": 409, "missing_fields": 422}.get(err.code, 500)
        return _from(err, status)
    # Accesso automatico (M9): vista login originale con le stesse credenziali del modulo.
    logged = run_view(_view("login"))
    _log_flashes("signup->login", logged)
    if logged.redirect_to and _user():
        return jsonify({"user": _user()}), 201
    return _error("auto_login_failed", 500, True)


@bp.post("/logout")
def logout():
    run_view(_view("logout"))
    return "", 204


@bp.get("/favourites")
def favourites():
    outcome = run_view(_view("dashboard"))
    if outcome.redirect_to:
        return _error("session_expired", 401)
    rows = outcome.context.get("favourites") or []
    return jsonify({"favourites": [favourite(r) for r in rows]})


# ---------------------------------------------------------------- percorso

def _route_payload(outcome: Outcome, *, speed_is_ms: bool, warnings=None) -> Dict[str, Any]:
    payload, reason = route_payload(outcome.context, outcome.recordings, speed_is_ms=speed_is_ms, warnings=warnings)
    if reason:
        log.warning("risposta degradata: %s", reason)
    return payload


@bp.post("/route")
def route():
    if _user() is None:
        return _error("session_expired", 401)
    if not otp_ready():
        return _error("otp_unavailable", 503, True)
    outcome = run_view(_view("dashboard"), record_map=True)
    _log_flashes("route", outcome)
    if outcome.system_exit:
        return _error("otp_unavailable", 503, True)
    if outcome.redirect_to:
        return _error("session_expired", 401)

    warnings, blocking = [], []
    for msg in outcome.errors():
        side = is_favourite_label_warning(msg)
        (warnings.append(f"favourite_label_taken_{side}") if side else blocking.append(msg))

    if outcome.template == "result.html":
        return jsonify(_route_payload(outcome, speed_is_ms=False, warnings=warnings)), 200
    err = classify_route_error(blocking[-1]) if blocking else BridgeError("unknown", True)
    return _from(err, 422, warnings=warnings)


@bp.get("/examples/<int:example_id>")
def example(example_id: int):
    if example_id not in EXAMPLE_IDS:
        return _error("example_not_found", 404)
    if not otp_ready():
        return _error("otp_unavailable", 503, True)
    view = _view("debug_route")
    # La vista legge `path_id` dalla query string: richiesta interna con i soli parametri dell'esempio.
    with current_app.test_request_context(f"/debug-route?path_id={example_id}"):
        outcome = run_view(view, record_map=True)
    _log_flashes("example", outcome)
    if outcome.system_exit:
        return _error("otp_unavailable", 503, True)
    # Esito dal template, non dal codice HTTP: in errore la vista risponde 200 con login.html.
    if outcome.template != "result.html":
        return _error("example_failed", 502, True)
    data = _route_payload(outcome, speed_is_ms=True)
    data["exampleId"] = example_id
    return jsonify(data), 200


def register(app: Flask) -> None:
    if "oam_bridge" not in app.blueprints:
        app.register_blueprint(bp)
