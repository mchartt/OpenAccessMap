"""Esegue una vista ORIGINALE del backend e ne cattura l'esito (ADR-002 regole 1, 2, 5).

- Un solo ricevitore del segnale `template_rendered`, collegato una volta all'avvio, che scrive
  nella `ContextVar` della richiesta corrente (mai connect/disconnect per richiesta).
- I flash: catturati con il segnale `message_flashed` (ricevitore unico, come sopra), perché i
  template del backend li consumano con `get_flashed_messages`; puliti dalla sessione prima e
  dopo la vista, così non ricompaiono in `/classic`.
- `SystemExit` (attendi_otp dopo 3 minuti) diventa un esito, non la morte del thread.
"""
from __future__ import annotations

import contextvars
from dataclasses import dataclass, field
from typing import Any, Callable, Dict, List, Optional, Tuple

from flask import Flask, message_flashed, session, template_rendered

from . import recording

_capture: contextvars.ContextVar[Optional[List[Tuple[str, Dict[str, Any]]]]] = contextvars.ContextVar(
    "oam_templates", default=None
)
_flashed: contextvars.ContextVar[Optional[List[Tuple[str, str]]]] = contextvars.ContextVar(
    "oam_flashes", default=None
)
_connected: set = set()

# Variabili di contesto dei template che il ponte legge (le altre si ignorano).
CONTEXT_KEYS = ("resultData", "inputQueryVars", "result", "favourites", "user")


def _on_render(sender: Any, template: Any, context: Dict[str, Any], **extra: Any) -> None:
    rendered = _capture.get()
    if rendered is None:
        return
    rendered.append((template.name, {k: context.get(k) for k in CONTEXT_KEYS if k in context}))


def _on_flash(sender: Any, message: Any, category: Any, **extra: Any) -> None:
    flashed = _flashed.get()
    if flashed is not None:
        flashed.append((str(category), str(message)))


def connect(app: Flask) -> None:
    """Collega i ricevitori unici all'avvio (idempotente)."""
    if id(app) in _connected:
        return
    template_rendered.connect(_on_render, app, weak=False)
    message_flashed.connect(_on_flash, app, weak=False)
    _connected.add(id(app))


@dataclass
class Outcome:
    """Esito di una vista: redirect, template renderizzato o uscita del processo."""

    redirect_to: Optional[str] = None
    template: Optional[str] = None
    context: Dict[str, Any] = field(default_factory=dict)
    flashes: List[Tuple[str, str]] = field(default_factory=list)
    recordings: List[recording.Recording] = field(default_factory=list)
    system_exit: bool = False
    status: int = 200

    def errors(self) -> List[str]:
        return [msg for cat, msg in self.flashes if cat == "error"]


def run_view(view: Callable[[], Any], record_map: bool = False) -> Outcome:
    """Esegue `view` nel contesto della richiesta corrente del ponte."""
    session.pop("_flashes", None)
    rendered: List[Tuple[str, Dict[str, Any]]] = []
    flashed: List[Tuple[str, str]] = []
    tok_cap = _capture.set(rendered)
    tok_fl = _flashed.set(flashed)
    tok_rec = recording.start() if record_map else None
    outcome = Outcome()
    try:
        response = view()
    except SystemExit:
        outcome.system_exit = True
        response = None
    finally:
        _capture.reset(tok_cap)
        _flashed.reset(tok_fl)
        if tok_rec is not None:
            outcome.recordings = recording.stop(tok_rec)

    session.pop("_flashes", None)
    outcome.flashes = flashed

    if response is not None and not isinstance(response, str):
        outcome.status = getattr(response, "status_code", 200)
        if 300 <= outcome.status < 400:
            outcome.redirect_to = response.headers.get("Location")
    if rendered:
        outcome.template, outcome.context = rendered[-1]
    return outcome
