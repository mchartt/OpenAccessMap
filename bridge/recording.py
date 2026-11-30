"""RecordingMap: sottoclasse di `maps.Map` che registra i dati semantici della mappa (ADR-002).

Ogni override:
- registra in `try/except` (un errore del ponte non deve mai rompere il backend, anche `/classic`);
- chiama SEMPRE `super()` e ne restituisce il valore (principio di sostituzione: `router` usa
  `map = map.aggiungiMezzoPubblico(...)`).

L'istanza si collega alla richiesta corrente con una `ContextVar`: ogni thread di waitress ha il
proprio contesto, quindi due calcoli concorrenti non si scambiano le registrazioni.
"""
from __future__ import annotations

import contextvars
import logging
from typing import Any, Dict, List, Optional

log = logging.getLogger("bridge.recording")

# Lista delle mappe create durante la richiesta corrente (None = nessuna registrazione attiva).
_current: contextvars.ContextVar[Optional[List["Recording"]]] = contextvars.ContextVar(
    "oam_recordings", default=None
)


class Recording:
    """Dati semantici registrati da una mappa, in ordine di chiamata."""

    def __init__(self) -> None:
        self.walk_paths: List[List[List[float]]] = []  # una geometria [[lat, lon], ...] per chiamata
        self.element_calls: List[Dict[str, List[Dict[str, Any]]]] = []
        self.transit_calls: List[Dict[str, Any]] = []
        self.errors: List[str] = []


def start() -> contextvars.Token:
    return _current.set([])


def stop(token: contextvars.Token) -> List[Recording]:
    recordings = _current.get() or []
    _current.reset(token)
    return recordings


def _coord(c: Any) -> List[float]:
    return [float(c[0]), float(c[1])]


def _element(e: Any) -> Dict[str, Any]:
    centroid = getattr(e, "coordinate_centroide", None) or {}
    return {
        "id": str(getattr(e, "id", "")),
        "name": str(getattr(e, "nome", "") or ""),
        "description": str(getattr(e, "descrizione", "") or ""),
        "lat": float(centroid.get("latitudine")),
        "lon": float(centroid.get("longitudine")),
        "obstacleFor": list(getattr(e, "barriera_per", None) or []),
        "facilitatorFor": list(getattr(e, "facilitatore_per", None) or []),
        "serviceFor": list(getattr(e, "infrastruttura_per", None) or []),
    }


def make_recording_map(base: type) -> type:
    """Crea la sottoclasse di `base` (la `maps.Map` del backend, letta all'avvio)."""
    import polyline  # dipendenza già presente in app/requirements.txt

    class RecordingMap(base):  # type: ignore[misc, valid-type]
        def __init__(self, *args: Any, **kwargs: Any) -> None:
            super().__init__(*args, **kwargs)
            self._oam = Recording()
            try:
                lst = _current.get()
                if lst is not None:
                    lst.append(self._oam)
            except Exception:  # pragma: no cover - difesa
                log.exception("registrazione: init")

        def aggiungiPercorso(self, percorso: Any, *args: Any, **kwargs: Any) -> Any:
            try:
                self._oam.walk_paths.append([_coord(c) for c in percorso.coordinate_della_polyline])
            except Exception as exc:
                self._oam.errors.append(f"aggiungiPercorso: {exc!r}")
                log.exception("registrazione: aggiungiPercorso")
            return super().aggiungiPercorso(percorso, *args, **kwargs)

        def aggiungiBarriereFacilitatoriInfrastrutture(
            self, barriere: Any, facilitatori: Any, infrastrutture: Any, *args: Any, **kwargs: Any
        ) -> Any:
            try:
                self._oam.element_calls.append(
                    {
                        "obstacle": [_element(e) for e in barriere],
                        "facilitator": [_element(e) for e in facilitatori],
                        "service": [_element(e) for e in infrastrutture],
                    }
                )
            except Exception as exc:
                self._oam.errors.append(f"aggiungiBarriere...: {exc!r}")
                log.exception("registrazione: elementi")
            return super().aggiungiBarriereFacilitatoriInfrastrutture(
                barriere, facilitatori, infrastrutture, *args, **kwargs
            )

        def aggiungiMezzoPubblico(
            self, inizio: Any, fine: Any, nome_inizio: Any, nome_fine: Any,
            tipologia_mezzo: Any, nome_linea: Any, traccia: Any, *args: Any, **kwargs: Any
        ) -> Any:
            try:
                self._oam.transit_calls.append(
                    {
                        "from": {"name": str(nome_inizio), "lat": float(inizio[0]), "lon": float(inizio[1])},
                        "to": {"name": str(nome_fine), "lat": float(fine[0]), "lon": float(fine[1])},
                        "mode": str(tipologia_mezzo).upper(),
                        "line": str(nome_linea).strip(),
                        "geometry": [_coord(c) for c in polyline.decode(traccia)] if traccia else [],
                    }
                )
            except Exception as exc:
                self._oam.errors.append(f"aggiungiMezzoPubblico: {exc!r}")
                log.exception("registrazione: mezzo")
            return super().aggiungiMezzoPubblico(
                inizio, fine, nome_inizio, nome_fine, tipologia_mezzo, nome_linea, traccia, *args, **kwargs
            )

    RecordingMap.__name__ = "RecordingMap"
    RecordingMap.__qualname__ = "RecordingMap"
    return RecordingMap


def install(maps_module: Any) -> type:
    """Sostituisce `maps.Map` nel processo (idempotente). `router` crea la mappa con `maps.Map()`."""
    current = maps_module.Map
    if getattr(current, "__name__", "") == "RecordingMap":
        return current
    cls = make_recording_map(current)
    maps_module.Map = cls
    return cls
