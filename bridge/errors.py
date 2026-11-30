"""Catena di responsabilità: testo di un messaggio flash del backend -> codice di dominio stabile.

I testi del backend cambiano nel tempo: ogni regola riconosce un testo, `unknown` chiude la catena.
Nuovo errore = nuova regola in coda alla lista giusta. Le tabelle seguono `docs/ux.md` §8.
Il testo grezzo del backend NON esce mai dal ponte (ADR-002 regola 3): solo il codice.
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Callable, List, Optional, Tuple

# Prefisso applicato dal backend a OGNI RuntimeError del routing, non solo ai casi fuori area.
ROUTING_PREFIX = "Percorso troppo fuori da Milano: "


@dataclass(frozen=True)
class BridgeError:
    code: str
    retryable: bool


UNKNOWN = BridgeError("unknown", True)

Rule = Tuple[Callable[[str], bool], BridgeError]


def _starts(prefix: str) -> Callable[[str], bool]:
    return lambda text: text.startswith(prefix)


def _contains(fragment: str) -> Callable[[str], bool]:
    return lambda text: fragment in text


def _matches(pattern: str) -> Callable[[str], bool]:
    rx = re.compile(pattern)
    return lambda text: rx.search(text) is not None


# Regole per il testo DOPO il prefisso del routing.
_AFTER_PREFIX: List[Rule] = [
    (_starts("Impossibile calcolare questo percorso con OTP"), BridgeError("no_transit_route", False)),
    (_starts("ORS non ha trovato nessun percorso pedonale"), BridgeError("no_walk_route", False)),
    (_starts("La richiesta a ORS è troppo grande"), BridgeError("route_too_large", False)),
    (_contains("ORS_API_KEY"), BridgeError("walk_service_config", True)),
    (_starts("Chiave API ORS non valida"), BridgeError("walk_service_config", True)),
    (_starts("Accesso negato da ORS"), BridgeError("walk_service_config", True)),
    (_starts("Errore HTTP da ORS"), BridgeError("walk_service_unavailable", True)),
    (_starts("Errore imprevisto durante la comunicazione con ORS"), BridgeError("walk_service_unavailable", True)),
    (_starts("Richiesta non valida inviata a ORS"), BridgeError("route_invalid", False)),
]

# Regole per il testo completo del flash del calcolo.
_ROUTE: List[Rule] = [
    (_matches(r"^(Seleziona un indirizzo valido|Coordinate non valide) per from\b"), BridgeError("from_missing", False)),
    (_matches(r"^(Seleziona un indirizzo valido|Coordinate non valide) per to\b"), BridgeError("to_missing", False)),
    (_starts("Preferito FROM non valido"), BridgeError("from_favourite_invalid", False)),
    (_starts("Preferito TO non valido"), BridgeError("to_favourite_invalid", False)),
    (_starts("OTP non è raggiungibile"), BridgeError("otp_unavailable", True)),
    (_starts("Errore generico durante il routing"), BridgeError("routing_failed", True)),
    (_starts("Errore nel rendering della mappa"), BridgeError("map_render_failed", True)),
]

_AUTH: List[Rule] = [
    (_starts("Utente non trovato"), BridgeError("invalid_credentials", False)),
    (_starts("Password errata"), BridgeError("invalid_credentials", False)),
    (_starts("Username già esistente"), BridgeError("username_taken", False)),
    (_starts("Email già esistente"), BridgeError("email_taken", False)),
    (_starts("Username, email e password sono obbligatori"), BridgeError("missing_fields", False)),
    (_starts("Errore database"), BridgeError("signup_failed", True)),
]

_LABEL_WARNING = re.compile(r"^Label (FROM|TO) già esistente tra i preferiti")


def _first(rules: List[Rule], text: str) -> Optional[BridgeError]:
    for test, error in rules:
        if test(text):
            return error
    return None


def safe_text(text: str) -> str:
    """Tronca prima di "\\nDettagli:" (traceback). Serve solo per i log del server."""
    return (text or "").split("\nDettagli:", 1)[0].strip()


def classify_route_error(text: str) -> BridgeError:
    text = safe_text(text)
    if text.startswith(ROUTING_PREFIX):
        return _first(_AFTER_PREFIX, text[len(ROUTING_PREFIX):]) or UNKNOWN
    return _first(_ROUTE, text) or UNKNOWN


def classify_auth_error(text: str) -> BridgeError:
    return _first(_AUTH, safe_text(text)) or UNKNOWN


def is_favourite_label_warning(text: str) -> Optional[str]:
    """'from' | 'to' se il flash è l'avviso non bloccante di etichetta duplicata, altrimenti None."""
    m = _LABEL_WARNING.match(safe_text(text))
    return m.group(1).lower() if m else None
