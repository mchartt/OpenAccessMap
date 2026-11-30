#!/usr/bin/env python3
"""Calcola il confine dell'area di servizio ("fuori area", M2) dai dati del backend.

Confine = riquadro dichiarato nell'intestazione del file OSM (`MyMilan.osm.pbf`, HeaderBBox;
obbligatorio) INTERSECATO con il riquadro delle fermate GTFS (`Milano-gtfs.zip`, stops.txt).
Decisione: `docs/architettura.md` §5.

Solo libreria standard: nessuna dipendenza esterna. Sola lettura dei dati del backend.
Uso: python3 ops/service_area.py [--write frontend/src/content/service-area.json]
"""
from __future__ import annotations

import csv
import io
import json
import struct
import sys
import zipfile
import zlib
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
PBF = REPO / "data/OTP_data/staging/MyMilan.osm.pbf"
GTFS = REPO / "data/OTP_data/staging/Milano-gtfs.zip"


def _varint(buf: bytes, i: int) -> tuple[int, int]:
    shift = result = 0
    while True:
        b = buf[i]
        i += 1
        result |= (b & 0x7F) << shift
        if not b & 0x80:
            return result, i
        shift += 7


def _fields(buf: bytes):
    """Campi protobuf (numero, tipo, valore) di un messaggio, senza schema."""
    i = 0
    while i < len(buf):
        key, i = _varint(buf, i)
        num, wt = key >> 3, key & 7
        if wt == 0:
            val, i = _varint(buf, i)
        elif wt == 2:
            ln, i = _varint(buf, i)
            val, i = buf[i:i + ln], i + ln
        elif wt == 1:
            val, i = buf[i:i + 8], i + 8
        elif wt == 5:
            val, i = buf[i:i + 4], i + 4
        else:
            raise ValueError(f"tipo protobuf non gestito: {wt}")
        yield num, wt, val


def _zigzag(n: int) -> int:
    return (n >> 1) ^ -(n & 1)


def osm_bbox(path: Path) -> dict:
    with path.open("rb") as f:
        (hlen,) = struct.unpack(">I", f.read(4))
        header = dict((n, v) for n, _, v in _fields(f.read(hlen)))
        if header.get(1) != b"OSMHeader":
            raise ValueError("il primo blocco del PBF non è OSMHeader")
        blob = dict((n, v) for n, _, v in _fields(f.read(header[3])))
    data = zlib.decompress(blob[3]) if 3 in blob else blob[1]
    hb = dict((n, v) for n, _, v in _fields(data))
    if 1 not in hb:
        raise ValueError("il PBF non dichiara HeaderBBox")
    bb = {n: _zigzag(v) / 1e9 for n, _, v in _fields(hb[1])}
    return {"west": bb[1], "east": bb[2], "north": bb[3], "south": bb[4]}


def gtfs_bbox(path: Path) -> dict:
    with zipfile.ZipFile(path) as z, z.open("stops.txt") as raw:
        rows = csv.DictReader(io.TextIOWrapper(raw, encoding="utf-8-sig"))
        lats, lons = [], []
        for r in rows:
            try:
                lats.append(float(r["stop_lat"]))
                lons.append(float(r["stop_lon"]))
            except (KeyError, ValueError):
                continue
    return {"south": min(lats), "north": max(lats), "west": min(lons), "east": max(lons)}


def intersect(a: dict, b: dict) -> dict:
    out = {
        "south": max(a["south"], b["south"]),
        "north": min(a["north"], b["north"]),
        "west": max(a["west"], b["west"]),
        "east": min(a["east"], b["east"]),
    }
    if out["south"] >= out["north"] or out["west"] >= out["east"]:
        raise ValueError("i riquadri OSM e GTFS non si intersecano")
    return {k: round(v, 5) for k, v in out.items()}


def main(argv: list[str]) -> int:
    osm, gtfs = osm_bbox(PBF), gtfs_bbox(GTFS)
    area = intersect(osm, gtfs)
    doc = {
        "_fonte": "ops/service_area.py: riquadro OSM (MyMilan.osm.pbf) ∩ riquadro fermate GTFS (Milano-gtfs.zip)",
        "osm": osm,
        "gtfs": gtfs,
        "area": area,
    }
    text = json.dumps(doc, indent=2, ensure_ascii=False) + "\n"
    if len(argv) == 2 and argv[0] == "--write":
        Path(argv[1]).write_text(text, encoding="utf-8")
    print(text, end="")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
