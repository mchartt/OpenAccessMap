"""Assembla docs/context/mockup/mockup-v3.html: token reali, simboli dei pittogrammi, render in stile gesso
e Linea del percorso orizzontale dall'esempio reale registrato dal backend.
Uso: python3 build_mockup_v2.py <esempio.json> <cartella render>"""
import base64, json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parents[3]; HERE = pathlib.Path(__file__).parent
ex = json.load(open(sys.argv[1])); R = pathlib.Path(sys.argv[2])
uri = lambda n: "data:image/jpeg;base64," + base64.b64encode((R / n).read_bytes()).decode()
icons = (ROOT / "docs/context/icons/pittogrammi.html").read_text()
symbols = re.search(r'<svg width="0" height="0".*?</svg>\n', icons, re.S).group(0)
# colori dei contenitori dai token
symbols = (symbols.replace('fill="#FFFFFF" stroke="#FFFFFF"', 'fill="var(--sign-halo)" stroke="var(--sign-halo)"')
                  .replace('fill="#FFFFFF" stroke="#B8312F"', 'fill="var(--sign-obstacle-fill)" stroke="var(--sign-obstacle-border)"')
                  .replace('fill="#1E7A4E" stroke="#FFFFFF"', 'fill="var(--sign-facilitator)" stroke="var(--sign-halo)"')
                  .replace('fill="#2D5BA8" stroke="#FFFFFF"', 'fill="var(--sign-service)" stroke="var(--sign-halo)"')
                  .replace('fill="#1C2125" stroke="#FFFFFF"', 'fill="var(--sign-terminal-fill)" stroke="var(--sign-halo)"')
                  .replace('var(--pict-cut, #fff)', 'var(--pict-cut, var(--sign-terminal-fill))'))
def sign(container, pict, size=32, cls="sign"):
    pad = {"c-obstacle": (11, 17, 26), "c-facilitator": (10, 10, 28), "c-terminal": (10, 10, 28)}.get(container, (8, 8, 32))
    color = "var(--sign-obstacle-pictogram)" if container == "c-obstacle" else "var(--sign-pictogram)"
    return (f'<svg class="{cls}" width="{size}" height="{size}" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="#{container}"/>'
            f'<svg x="{pad[0]}" y="{pad[1]}" width="{pad[2]}" height="{pad[2]}" viewBox="0 0 24 24" style="color:{color}"><use href="#{pict}"/></svg></svg>')
def plain(pict, size=24):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="color:currentColor"><use href="#{pict}"/></svg>'

# Linea del percorso orizzontale in scala sui tempi reali
legs = ex["legs"]; total = sum(l["duration"] for l in legs)
W, y, x0 = 1200, 92, 24; k = (W - 2 * x0) / total
xs = [x0]
for l in legs: xs.append(xs[-1] + l["duration"] * k)
walk0 = 1235.0
at = lambda m: xs[0] + (xs[1] - xs[0]) * m / walk0
p = []
for i, l in enumerate(legs):
    w = 18 if l["mode"] != "FOOT" else 7
    p.append(f'<line x1="{xs[i]:.0f}" y1="{y}" x2="{xs[i+1]:.0f}" y2="{y}" stroke="var(--route-line-casing)" stroke-width="{w+4}" stroke-linecap="round"/>')
    p.append(f'<line x1="{xs[i]:.0f}" y1="{y}" x2="{xs[i+1]:.0f}" y2="{y}" stroke="var(--route-line-color)" stroke-width="{w}" stroke-linecap="round"/>')
for x in (xs[1], xs[2]):
    p.append(f'<circle cx="{x:.0f}" cy="{y}" r="11" fill="var(--route-line-stop-fill)" stroke="var(--route-line-stop-stroke-color)" stroke-width="4"/>')
for x, pict in ((xs[0], "p-start"), (xs[-1], "p-arrive")):
    p.append(f'<g transform="translate({x-18:.0f},{y-18})">{sign("c-terminal", pict, 36, "s")}</g>')
def tick(x, cont, pict):
    return (f'<line x1="{x:.0f}" y1="{y-50}" x2="{x:.0f}" y2="{y-8}" stroke="var(--color-text)" stroke-width="2"/>'
            f'<g transform="translate({x-22:.0f},{y-96})">{sign(cont, pict, 44, "s")}</g>')
p += [tick(at(38), "c-service", "p-water"), tick(at(414), "c-obstacle", "p-curb"), tick(at(743), "c-service", "p-cafe")]
mid = (xs[1] + xs[2]) / 2
p.append(f'<rect x="{mid-52:.0f}" y="{y-16}" width="104" height="32" rx="4" fill="var(--badge-bg)"/>'
         f'<g transform="translate({mid-44:.0f},{y-11})"><svg width="22" height="22" viewBox="0 0 24 24" style="color:var(--badge-text)"><use href="#p-tram"/></svg></g>'
         f'<text x="{mid+12:.0f}" y="{y+6}" text-anchor="middle" font-size="17" font-weight="700" fill="var(--badge-text)" font-family="var(--font-text)">Tram 16</text>')
def lbl(x, ytxt, t, anchor="middle", muted=False):
    col = "var(--color-text-muted)" if muted else "var(--color-text)"
    return f'<text x="{x:.0f}" y="{ytxt}" text-anchor="{anchor}" font-size="16" fill="{col}" font-family="var(--font-text)">{t}</text>'
p += [lbl(xs[0], y+44, "21:24", "start"), lbl(xs[1], y+44, "21:39"), lbl(xs[2], y+44, "22:10"), lbl(xs[3], y+44, "22:22", "end"),
      lbl(xs[0], y+66, "Partenza", "start", True), lbl(xs[1], y+66, "C.so Magenta", "middle", True), lbl(xs[2], y+66, "V.le Molise", "middle", True), lbl(xs[3], y+66, "Arrivo", "end", True)]
hline = f'<svg class="diagram" viewBox="0 0 {W} 170" aria-hidden="true" focusable="false">{"".join(p)}</svg>'
logo = (ROOT / "docs/context/concept/logo-openaccessmap.svg").read_text()
logo = logo.replace(' role="img" aria-labelledby="t"', ' aria-hidden="true" focusable="false"')
for a, b in (('#1C2125', 'var(--color-text)'), ('#E2531B', 'var(--color-route)'), ('#FFFFFF', 'var(--color-surface)')):
    logo = logo.replace(f'"{a}"', f'"{b}"')
t = (HERE / "mockup-v3.template.html").read_text()
rep = {"{{TOKENS}}": (ROOT / "frontend/src/styles/tokens.css").read_text(), "{{BASE}}": (ROOT / "frontend/src/styles/base.css").read_text(),
       "{{SYMBOLS}}": symbols, "{{LOGO}}": logo, "{{HLINE}}": hline,
       "{{SIGN_WATER}}": sign("c-service", "p-water"), "{{SIGN_CURB}}": sign("c-obstacle", "p-curb"), "{{SIGN_CAFE}}": sign("c-service", "p-cafe"),
       "{{ICON_TRAM}}": plain("p-tram", 18), "{{ICON_TRANSIT}}": plain("p-tram", 28), "{{ICON_FOOT}}": plain("p-wheelchair", 28),
       "{{TERM_START}}": sign("c-terminal", "p-start", 32, "terminal"), "{{TERM_ARRIVE}}": sign("c-terminal", "p-arrive", 32, "terminal"),
       "{{LEG_OBS}}": sign("c-obstacle", "p-curb", 24, "s"), "{{LEG_FAC}}": sign("c-facilitator", "p-ramp", 24, "s"), "{{LEG_SVC}}": sign("c-service", "p-water", 24, "s"),
       "{{NORTH}}": '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><g transform="rotate(-58 16 16)"><path d="M16 3 22 26 16 21 10 26Z" fill="var(--color-text)"/><text x="16" y="17" text-anchor="middle" font-size="7" font-weight="700" fill="var(--color-surface)" font-family="var(--font-text)">N</text></g></svg>',
       "{{COVER1600}}": uri("cover-1600.jpg"), "{{COVER390}}": uri("cover-390.jpg"), "{{RES900}}": uri("result-900.jpg"), "{{RES390}}": uri("result-390.jpg")}
for a, b in rep.items(): t = t.replace(a, b)
(HERE / "mockup-v3.html").write_text(t); print("ok", len(t) // 1024, "KB")
