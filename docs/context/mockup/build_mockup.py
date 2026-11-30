"""Assembla docs/context/mockup/mockup.html dal template: token reali, logo, render e Linea del percorso
da un esempio reale registrato dal backend (JSON passato come argomento)."""
import base64, json, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[3]
HERE = pathlib.Path(__file__).parent
ex = json.load(open(sys.argv[1])); renders = pathlib.Path(sys.argv[2])
def uri(name):
    return "data:image/jpeg;base64," + base64.b64encode((renders / name).read_bytes()).decode()
legs = ex["legs"]; total = sum(l["duration"] for l in legs)
W, y, x0 = 600, 56, 14
k = (W - 2 * x0) / total
xs = [x0]
for l in legs: xs.append(xs[-1] + l["duration"] * k)
walk0_len = 1235  # lunghezza della geometria ORS del primo tratto (m), da ex
def at(m): return xs[0] + (xs[1] - xs[0]) * (m / walk0_len)
parts = []
for i, l in enumerate(legs):
    w = 16 if l["mode"] != "FOOT" else 6
    parts.append(f'<line x1="{xs[i]:.1f}" y1="{y}" x2="{xs[i+1]:.1f}" y2="{y}" stroke="var(--route-line-casing)" stroke-width="{w+4}" stroke-linecap="round"/>')
    parts.append(f'<line x1="{xs[i]:.1f}" y1="{y}" x2="{xs[i+1]:.1f}" y2="{y}" stroke="var(--route-line-color)" stroke-width="{w}" stroke-linecap="round"/>')
for x in (xs[1], xs[2]):
    parts.append(f'<circle cx="{x:.1f}" cy="{y}" r="9" fill="var(--route-line-stop-fill)" stroke="var(--route-line-stop-stroke-color)" stroke-width="4"/>')
obs = lambda x: f'<g transform="translate({x:.1f},{y-30})"><circle r="13" fill="var(--color-element-halo)" stroke="var(--marker-obstacle-ring)" stroke-width="3"/><path d="M0 -7 7 5H-7Z" fill="var(--marker-obstacle-shape)"/></g><line x1="{x:.1f}" y1="{y-17}" x2="{x:.1f}" y2="{y-5}" stroke="var(--color-text)" stroke-width="2"/>'
svc = lambda x: f'<line x1="{x:.1f}" y1="{y+5}" x2="{x:.1f}" y2="{y+17}" stroke="var(--color-text)" stroke-width="2"/><rect x="{x-10:.1f}" y="{y+17}" width="20" height="20" fill="var(--marker-service)" stroke="var(--color-element-halo)" stroke-width="2"/>'
parts += [svc(at(38)), obs(at(414)), svc(at(743))]
mid = (xs[1] + xs[2]) / 2
parts.append(f'<rect x="{mid-34:.1f}" y="{y-13}" width="68" height="26" rx="4" fill="var(--route-line-badge-bg)"/><text x="{mid:.1f}" y="{y+5}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--route-line-badge-text)" font-family="var(--font-text)">Tram 16</text>')
svg = f'<svg viewBox="0 0 {W} 100" aria-hidden="true" focusable="false">{"".join(parts)}</svg>'
ICON_OBS = '<svg width="32" height="32" viewBox="-16 -16 32 32" aria-hidden="true"><circle r="13" fill="var(--color-element-halo)" stroke="var(--marker-obstacle-ring)" stroke-width="3"/><path d="M0 -7 7 5H-7Z" fill="var(--marker-obstacle-shape)"/></svg>'
ICON_SVC = '<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="5" width="22" height="22" fill="var(--marker-service)"/><rect x="12" y="12" width="8" height="8" fill="var(--color-on-element)"/></svg>'
ICON_STOP = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="var(--route-line-stop-fill)" stroke="var(--route-line-stop-stroke-color)" stroke-width="4"/></svg>'
ol = f'''<ol aria-label="Il percorso in ordine">
<li><span></span><span>Partenza, in carrozzina</span><span class="km text-tabular">21:24</span></li>
<li>{ICON_SVC.replace('width="32" height="32"','width="24" height="24"')}<span>Fontana, servizio</span><span class="km text-tabular">38 m</span></li>
<li>{ICON_OBS.replace('width="32" height="32"','width="24" height="24"')}<span>Bordo marciapiede, ostacolo</span><span class="km text-tabular">414 m</span></li>
<li>{ICON_SVC.replace('width="32" height="32"','width="24" height="24"')}<span>Bar, servizio</span><span class="km text-tabular">743 m</span></li>
<li>{ICON_STOP}<span>Sali sul tram 16 a C.so Magenta Via Nirone</span><span class="km text-tabular">21:39</span></li>
<li>{ICON_STOP}<span>Scendi a V.le Molise</span><span class="km text-tabular">22:10</span></li>
<li><span></span><span>Arrivo</span><span class="km text-tabular">22:22</span></li>
</ol>'''
logo = (ROOT / "docs/context/concept/logo-openaccessmap.svg").read_text()
logo = logo.replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"').replace(' role="img" aria-labelledby="t"', '')
for a, b in (('#1C2125', 'var(--color-text)'), ('#E2531B', 'var(--color-route)'), ('#FFFFFF', 'var(--color-surface)')):
    logo = logo.replace(f'"{a}"', f'"{b}"')
t = (HERE / "mockup.template.html").read_text()
t = t.replace('<span class="kind"> · ostacolo</span><br>', '<br><span class="kind">Ostacolo</span><br>').replace('<span class="kind"> · servizio</span><br>', '<br><span class="kind">Servizio</span><br>')
t = t.replace(".panel{", ".text-h3{font-size:var(--font-size-h3)}\n.panel{", 1)
rep = {"{{TOKENS}}": (ROOT / "frontend/src/styles/tokens.css").read_text(), "{{BASE}}": (ROOT / "frontend/src/styles/base.css").read_text(),
       "{{LOGO}}": logo, "{{ROUTELINE}}": svg + ol, "{{ICON_OBS}}": ICON_OBS, "{{ICON_SVC}}": ICON_SVC,
       "{{COVER1440}}": uri("cover-1440.jpg"), "{{COVER390}}": uri("cover-390.jpg"), "{{RES900}}": uri("result-900.jpg"), "{{RES390}}": uri("result-390.jpg")}
for a, b in rep.items(): t = t.replace(a, b)
(HERE / "mockup.html").write_text(t)
print("ok", len(t)//1024, "KB")
