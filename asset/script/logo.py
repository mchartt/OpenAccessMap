"""Genera il logo di OpenAccessMap in SVG con il nome convertito in tracciati (Archivo, OFL,
istanza wght 800 / wdth 125) e il marchio (Linea del percorso in miniatura).
Uso: python asset/script/logo.py  (dalla radice del repo, con fonttools e uharfbuzz)"""
import pathlib
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "asset/originali/logo"; OUT.mkdir(parents=True, exist_ok=True)
VF = ROOT / "asset/originali/font/Archivo-VF.ttf"
GRAFITE, FILO, BIANCO = "#1C2125", "#E2531B", "#FFFFFF"

def text_path(text, size, wght=800, wdth=125):
    font = TTFont(VF)
    inst = instantiateVariableFont(font, {"wght": wght, "wdth": wdth})
    tmp = OUT / ".inst.ttf"; inst.save(tmp)
    blob = hb.Blob.from_file_path(str(tmp)); face = hb.Face(blob); hbf = hb.Font(face)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(hbf, buf, {"kern": True, "liga": True})
    tt = TTFont(tmp); gs = tt.getGlyphSet(); upm = tt["head"].unitsPerEm; scale = size / upm
    order = tt.getGlyphOrder(); x = 0; d = []
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        pen = SVGPathPen(gs)
        gs[order[info.codepoint]].draw(TransformPen(pen, (scale, 0, 0, -scale, (x + pos.x_offset) * scale, 0)))
        d.append(pen.getCommands()); x += pos.x_advance
    tmp.unlink()
    return " ".join(d), x * scale

def mark(stroke_text, route, stop_fill, ox=0, oy=0):
    # Linea del percorso in miniatura: tratto a piedi, tratto in mezzo, tratto a piedi, due fermate
    return f'''<g transform="translate({ox} {oy})" stroke-linecap="round">
  <line x1="8" y1="36" x2="96" y2="36" stroke="{stroke_text}" stroke-width="10"/>
  <line x1="8" y1="36" x2="28" y2="36" stroke="{route}" stroke-width="6"/>
  <line x1="28" y1="36" x2="76" y2="36" stroke="{stroke_text}" stroke-width="20"/>
  <line x1="28" y1="36" x2="76" y2="36" stroke="{route}" stroke-width="16"/>
  <line x1="76" y1="36" x2="96" y2="36" stroke="{route}" stroke-width="6"/>
  <circle cx="28" cy="36" r="9" fill="{stop_fill}" stroke="{stroke_text}" stroke-width="4"/>
  <circle cx="76" cy="36" r="9" fill="{stop_fill}" stroke="{stroke_text}" stroke-width="4"/>
</g>'''

d, w = text_path("OpenAccessMap", 34)
W = int(116 + w + 8)
def horizontal(text_col, stop_fill, name):
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 72" width="{W}" height="72" role="img" aria-labelledby="t"><title id="t">OpenAccessMap</title>
{mark(text_col, FILO, stop_fill)}
<path transform="translate(116 48)" fill="{text_col}" d="{d}"/>
</svg>'''
    (OUT / name).write_text(svg)
horizontal(GRAFITE, BIANCO, "logo-orizzontale.svg")
horizontal(BIANCO, GRAFITE, "logo-orizzontale-negativo.svg")
(OUT / "marchio.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 104 72" width="104" height="72" role="img" aria-label="OpenAccessMap">{mark(GRAFITE, FILO, BIANCO)}</svg>')
# Favicon quadrata: fondo Grafite, marchio ridisegnato per 16-32 px (tratti più spessi, una fermata)
fav = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><title>OpenAccessMap</title>
<rect width="64" height="64" rx="12" fill="{GRAFITE}"/>
<path d="M13 46H29L47 22" fill="none" stroke="{FILO}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="13" cy="46" r="7" fill="{BIANCO}" stroke="{GRAFITE}" stroke-width="3"/><circle cx="47" cy="22" r="7" fill="{BIANCO}" stroke="{GRAFITE}" stroke-width="3"/>
</svg>'''
(OUT / "favicon.svg").write_text(fav)
print("ok", W)
