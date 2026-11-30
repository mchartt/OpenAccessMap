"""Punto d'ingresso unico (ADR-003): un processo, una origine.

| Prefisso       | Va a                                                          |
|----------------|---------------------------------------------------------------|
| /api/v1/       | ponte (Blueprint registrato sull'app del backend)             |
| /api/geocode   | backend, invariato                                            |
| /classic/      | interfaccia attuale del backend, intera (stessa sessione)      |
| tutto il resto | file statici di frontend/dist, con 404.html                   |

Nessun file del team viene modificato: `maps.Map` è sostituita nel processo da `RecordingMap`.
Uso:  python -m bridge.wsgi [--port 5100]   (waitress se installato, altrimenti server di sviluppo)
"""
from __future__ import annotations

import logging
import mimetypes
import os
import sys
from pathlib import Path
from typing import Any, Callable, Iterable, Optional

REPO = Path(__file__).resolve().parent.parent
APP_DIR = REPO / "app"
DIST = Path(os.environ.get("OAM_DIST", REPO / "frontend" / "dist"))
DEV_SECRET = "dev-secret-key-change-me"


def _check_secret() -> None:
    """Fuori dallo sviluppo il segreto di sessione è obbligatorio (sessioni falsificabili)."""
    if os.environ.get("OAM_ENV", "production") == "development":
        return
    secret = os.environ.get("FLASK_SECRET_KEY", "")
    if not secret or secret == DEV_SECRET:
        raise SystemExit("bridge: FLASK_SECRET_KEY obbligatorio fuori dallo sviluppo (OAM_ENV=development per lo sviluppo)")


def load_backend():
    """Importa il backend del team con RecordingMap installata e il ponte registrato."""
    if str(APP_DIR) not in sys.path:
        sys.path.insert(0, str(APP_DIR))
    import maps  # noqa: E402  (modulo del backend)

    from . import api, invoke, recording

    recording.install(maps)
    import main  # noqa: E402

    invoke.connect(main.app)
    api.register(main.app)
    return main.app


class StaticSite:
    """File statici della build Astro: /x -> x, x/index.html, x.html; altrimenti 404.html."""

    def __init__(self, root: Path) -> None:
        self.root = root.resolve()

    def _resolve(self, path: str) -> Optional[Path]:
        rel = path.lstrip("/")
        for candidate in (rel, f"{rel}/index.html".lstrip("/"), f"{rel}.html"):
            target = (self.root / candidate).resolve()
            if self.root in target.parents or target == self.root:
                if target.is_file():
                    return target
        return None

    def __call__(self, environ: dict, start_response: Callable) -> Iterable[bytes]:
        if environ.get("REQUEST_METHOD") not in ("GET", "HEAD"):
            start_response("405 Method Not Allowed", [("Content-Type", "text/plain"), ("Allow", "GET, HEAD")])
            return [b"Method Not Allowed"]
        target = self._resolve(environ.get("PATH_INFO", "/"))
        status = "200 OK"
        if target is None:
            status = "404 Not Found"
            target = self.root / "404.html"
            if not target.is_file():
                start_response(status, [("Content-Type", "text/plain; charset=utf-8")])
                return ["Pagina non trovata. Il frontend non è stato ancora compilato.".encode()]
        ctype = mimetypes.guess_type(str(target))[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript", "image/svg+xml"):
            ctype += "; charset=utf-8"
        cache = "public, max-age=31536000, immutable" if "/_astro/" in str(target) else "no-cache"
        body = target.read_bytes()
        start_response(status, [("Content-Type", ctype), ("Content-Length", str(len(body))), ("Cache-Control", cache)])
        return [] if environ.get("REQUEST_METHOD") == "HEAD" else [body]


class Dispatcher:
    """Smistamento per prefisso. /classic monta la stessa app Flask con SCRIPT_NAME=/classic."""

    def __init__(self, backend: Any, static: Callable) -> None:
        self.backend = backend
        self.static = static

    def __call__(self, environ: dict, start_response: Callable) -> Iterable[bytes]:
        path = environ.get("PATH_INFO", "") or "/"
        if path == "/classic":
            start_response("308 Permanent Redirect", [("Location", "/classic/")])
            return [b""]
        if path.startswith("/classic/"):
            environ["SCRIPT_NAME"] = environ.get("SCRIPT_NAME", "") + "/classic"
            environ["PATH_INFO"] = path[len("/classic"):]
            return self.backend(environ, start_response)
        if path.startswith("/api/v1/") or path == "/api/geocode":
            return self.backend(environ, start_response)
        return self.static(environ, start_response)


def create_app() -> Dispatcher:
    _check_secret()
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(levelname)s %(message)s")
    backend = load_backend()
    return Dispatcher(backend, StaticSite(DIST))


def main(argv: Optional[list] = None) -> None:
    import argparse

    parser = argparse.ArgumentParser(description="OpenAccessMap: ponte + frontend + /classic")
    parser.add_argument("--host", default=os.environ.get("OAM_HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("OAM_PORT", "5100")))
    args = parser.parse_args(argv)
    application = create_app()
    try:
        from waitress import serve
    except ImportError:
        from werkzeug.serving import run_simple

        logging.getLogger("bridge").warning("waitress assente: server di sviluppo multi-thread")
        run_simple(args.host, args.port, application, threaded=True)
        return
    serve(application, host=args.host, port=args.port, threads=8)


if __name__ == "__main__":
    main()
