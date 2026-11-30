"""Oggetti registrati + contesto di `result.html` -> JSON `/api/v1` (schema versione 1).

Invarianti di registrazione (ADR-002 regola 4), verificati a ogni risposta:
  chiamate aggiungiPercorso = chiamate aggiungiBarriere... = tappe FOOT di resultData;
  chiamate aggiungiMezzoPubblico = tappe non FOOT.
Abbinamento alle tappe in ordine dentro ogni tipo (router aggiunge prima i mezzi, poi i tratti
a piedi). Se un invariante fallisce: `degraded: true`, nessuna geometria né elementi presentati
come completi; il frontend usa la mappa del backend (`classicHtml`).
"""
from __future__ import annotations

from typing import Any, Dict, List, Optional, Tuple

from .recording import Recording

SCHEMA_VERSION = 1


def _check(recordings: List[Recording], legs: List[Dict[str, Any]]) -> Optional[str]:
    if len(recordings) != 1:
        return f"mappe registrate: {len(recordings)} (attesa 1)"
    rec = recordings[0]
    if rec.errors:
        return "errori di registrazione: " + "; ".join(rec.errors)
    foot = sum(1 for leg in legs if str(leg.get("mode", "")).upper() == "FOOT")
    transit = len(legs) - foot
    if not (len(rec.walk_paths) == len(rec.element_calls) == foot):
        return f"tratti a piedi: percorsi={len(rec.walk_paths)} elementi={len(rec.element_calls)} tappe={foot}"
    if len(rec.transit_calls) != transit:
        return f"mezzi: registrati={len(rec.transit_calls)} tappe={transit}"
    if any(len(p) < 2 for p in rec.walk_paths):
        return "geometria a piedi vuota"
    return None


def _leg_base(leg: Dict[str, Any]) -> Dict[str, Any]:
    duration = leg.get("duration")
    distance = leg.get("distance")
    return {
        "from": str(leg.get("start_name") or "?"),
        "to": str(leg.get("end_name") or "?"),
        "startTime": str(leg.get("start_time") or ""),
        "endTime": str(leg.get("end_time") or ""),
        "durationS": int(duration) if isinstance(duration, (int, float)) else None,
        "distanceM": int(distance) if isinstance(distance, (int, float)) else None,
    }


def _query(q: Dict[str, Any], speed_is_ms: bool) -> Dict[str, Any]:
    speed = float(q.get("speed") or 0)
    # /debug-route passa la velocità in m/s (bug noto del template): il ponte converte in km/h.
    speed_kmh = round(speed * 3.6 * 2) / 2 if speed_is_ms else speed
    f, t = q.get("from_coordinates") or {}, q.get("to_coordinates") or {}
    return {
        "from": {"lat": float(f.get("latitude")), "lon": float(f.get("longitude"))},
        "to": {"lat": float(t.get("latitude")), "lon": float(t.get("longitude"))},
        "wheelchair": bool(q.get("wheelchair")),
        "publicTransport": not bool(q.get("on_foot")),
        "speedKmh": speed_kmh,
        "requestedAtUtc": str(q.get("dateTime") or ""),
    }


def route_payload(
    context: Dict[str, Any], recordings: List[Recording], *, speed_is_ms: bool = False,
    warnings: Optional[List[str]] = None,
) -> Tuple[Dict[str, Any], Optional[str]]:
    """Restituisce (payload, motivo del degrado o None)."""
    legs_in: List[Dict[str, Any]] = list(context.get("resultData") or [])
    reason = _check(recordings, legs_in)
    legs: List[Dict[str, Any]] = []
    elements: List[Dict[str, Any]] = []
    rec = recordings[0] if recordings else None
    walk_i = transit_i = 0
    for index, leg in enumerate(legs_in):
        out = _leg_base(leg)
        if str(leg.get("mode", "")).upper() == "FOOT":
            out["kind"] = "walk"
            if reason is None and rec is not None:
                out["geometry"] = rec.walk_paths[walk_i]
                for kind, items in rec.element_calls[walk_i].items():
                    for item in items:
                        elements.append({**item, "kind": kind, "legIndex": index})
            walk_i += 1
        else:
            out["kind"] = "transit"
            out["mode"] = str(leg.get("mode", "")).upper()
            out["line"] = str(leg.get("line_name") or "")
            if reason is None and rec is not None:
                call = rec.transit_calls[transit_i]
                out["geometry"] = call["geometry"]
                # Stato per stazione non osservabile (bug n. 6 + calcolo interno): mai "verificato".
                out["stops"] = [
                    {**call["from"], "role": "board", "status": "unavailable"},
                    {**call["to"], "role": "alight", "status": "unavailable"},
                ]
            transit_i += 1
        legs.append(out)

    payload = {
        "schema": SCHEMA_VERSION,
        "legs": legs,
        "elements": elements if reason is None else [],
        "query": _query(context.get("inputQueryVars") or {}, speed_is_ms),
        "degraded": reason is not None,
        "warnings": warnings or [],
        "classicHtml": str(context.get("result") or ""),
    }
    return payload, reason


def favourite(row: Any) -> Dict[str, Any]:
    return {
        "id": int(row["id"]),
        "label": str(row["label"]),
        "lat": float(row["latitude"]),
        "lon": float(row["longitude"]),
    }
