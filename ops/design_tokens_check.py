#!/usr/bin/env python3
"""Sistema Plastico: legge tokens.css, genera docs/design-tokens.json, verifica contrasti WCAG e coerenza.
Uso: python3 ops/design_tokens_check.py . [--write-json] [--table]
  --write-json  rigenera docs/design-tokens.json da tokens.css (fonte unica)
  --table       stampa la tabella dei contrasti per DESIGN.md §13
Esce con codice 1 se una verifica fallisce."""
import json, math, re, sys
from pathlib import Path

repo = Path(sys.argv[1]); args = sys.argv[2:]
css_path = repo/'frontend/src/styles/tokens.css'; base_path = repo/'frontend/src/styles/base.css'
json_path = repo/'docs/design-tokens.json'; design_md = repo/'DESIGN.md'
css = css_path.read_text()

# ---------- parsing: solo i blocchi :root di primo livello senza data-motion/@media ----------
def strip_comments(s): return re.sub(r'/\*.*?\*/', '', s, flags=re.S)
def top_blocks(s):
    i, out = 0, []
    while True:
        j = s.find('{', i)
        if j < 0: return out
        sel = s[i:j].strip(); depth, k = 1, j+1
        while depth:
            depth += {'{':1,'}':-1}.get(s[k],0); k += 1
        out.append((sel, s[j+1:k-1])); i = k
raw = css; clean = strip_comments(css)
tokens, order, tier_of = {}, [], {}
derived = set(re.findall(r'(--[\w-]+):[^;]*;[^\n]*\[derivato\]', raw)) | set(re.findall(r'(--oam-z-\d+):', raw))  # livelli z: derivati per gruppo
for sel, body in top_blocks(clean):
    if sel.startswith('@') or 'data-motion' in sel or 'dark' in sel: continue
    for name, val in re.findall(r'(--[\w-]+)\s*:\s*([^;]+);', body):
        tokens[name] = ' '.join(val.split()); order.append(name)
def tier(n):
    if n.startswith('--oam-'): return 'primitive'
    if re.match(r'--(button|field|route-line|marker|map|notice|switch|panel)-', n): return 'component'
    return 'semantic'

# ---------- colore ----------
def lin(c): c/=255; return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
def delin(x): x=max(0,min(1,x)); return 12.92*x if x<=0.0031308 else 1.055*x**(1/2.4)-0.055
def oklch2hex(L,C,H):
    a=C*math.cos(math.radians(H)); b=C*math.sin(math.radians(H))
    l=(L+0.3963377774*a+0.2158037573*b)**3; m=(L-0.1055613458*a-0.0638541728*b)**3; s=(L-0.0894841775*a-1.2914855480*b)**3
    r=4.0767416621*l-3.3077115913*m+0.2309699292*s; g=-1.2684380046*l+2.6097574011*m-0.3413193965*s; bl=-0.0041960863*l-0.7034186147*m+1.7076147010*s
    return '#'+''.join(f"{round(delin(v)*255):02X}" for v in (r,g,bl))
def parse_oklch(v):
    m = re.fullmatch(r'oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)', v)
    return oklch2hex(float(m[1])/100, float(m[2]), float(m[3])) if m else None
def resolve(n, seen=()):
    v = tokens[n]; m = re.fullmatch(r'var\((--[\w-]+)\)', v)
    return resolve(m[1], seen+(n,)) if m else v
def hexof(n): return parse_oklch(resolve(n))
def L(h): r,g,b=[lin(int(h[i:i+2],16)) for i in (1,3,5)]; return 0.2126*r+0.7152*g+0.0722*b
def cr(a,b): x,y=sorted([L(a),L(b)],reverse=True); return (x+0.05)/(y+0.05)

failures = []
# commenti esadecimali dei primitivi = valore OKLCH
for n in order:
    if n.startswith('--oam-color-'):
        cm = re.search(re.escape(n)+r':[^;]*;\s*/\*\s*(#[0-9A-F]{6})', raw)
        if not cm or cm[1] != hexof(n): failures.append(f"esadecimale in commento diverso da OKLCH: {n}")

# ---------- coppie (primo = primo piano, secondo = fondo, soglia, uso) ----------
T, G = 4.5, 3.0
pairs = [
 ('--color-text','--color-bg',T,'Testo principale su pagina'),
 ('--color-text','--color-surface',T,'Testo su pannelli e campi'),
 ('--color-text','--color-surface-muted',T,'Testo su fondo città, passaggio di controlli chiari'),
 ('--color-text','--color-surface-pressed',T,'Testo su controllo chiaro premuto'),
 ('--color-text','--color-danger-surface',T,'Testo negli avvisi'),
 ('--color-text-muted','--color-bg',T,'Testo secondario su pagina'),
 ('--color-text-muted','--color-surface',T,'Aiuto dei campi, segnaposto'),
 ('--color-text-muted','--color-surface-muted',T,'Testo secondario su fondo città'),
 ('--color-on-action','--color-action',T,'Pulsante primario, riposo'),
 ('--color-on-action','--color-action-hover',T,'Pulsante primario, passaggio'),
 ('--color-on-action','--color-action-active',T,'Pulsante primario, premuto'),
 ('--color-danger','--color-bg',T,'Testo di errore su pagina'),
 ('--color-danger','--color-surface',T,'Errore di campo'),
 ('--color-danger','--color-danger-surface',T,'Titolo di avviso di errore'),
 ('--color-success','--color-bg',T,'Conferma su pagina'),
 ('--color-success','--color-surface',T,'Conferma su pannello'),
 ('--color-disabled-text','--color-disabled-surface',T,'Testo disabilitato (esente, comunque leggibile)'),
 ('--color-selection-text','--color-selection-bg',T,'Selezione del testo'),
 ('--color-on-line-badge','--color-line-badge',T,'Badge della linea dei mezzi'),
 ('--map-attribution-text','--map-attribution-bg',T,'Attribuzione OSM/Esri'),
 ('--marker-endpoint-text','--marker-endpoint-bg',T,'Lettera P/A su marcatore'),
 ('--color-border-control','--color-bg',G,'Bordo campo/interruttore su pagina'),
 ('--color-border-control','--color-surface',G,'Bordo campo su pannello'),
 ('--color-border-control-hover','--color-surface',G,'Bordo campo, passaggio'),
 ('--color-border-control','--color-surface-muted',G,'Bordo controllo su fondo città'),
 ('--color-focus','--color-bg',G,'Anello di fuoco su pagina'),
 ('--color-focus','--color-surface',G,'Anello di fuoco su pannello'),
 ('--color-focus','--color-focus-halo',G,'Anello contro alone Bianco'),
 ('--color-focus-halo','--color-action',G,'Alone Bianco su pulsante Grafite / fondi scuri'),
 ('--color-route','--color-route-casing',G,'Filo contro il suo bordo'),
 ('--color-route-casing','--color-map-land',G,'Bordo del filo su fondo città'),
 ('--color-route-casing','--color-map-building',G,'Bordo del filo su edifici Cartone'),
 ('--color-route-casing','--color-map-road',G,'Bordo del filo su strade'),
 ('--color-route-casing','--color-bg',G,'Linea del percorso su pagina'),
 ('--color-route-casing','--color-surface',G,'Linea del percorso su pannello'),
 ('--color-stop-stroke','--color-stop-fill',G,'Cerchio di fermata'),
 ('--color-obstacle','--color-element-halo',G,'Anello ostacolo contro alone'),
 ('--color-obstacle','--color-surface',G,'Anello ostacolo su pannello'),
 ('--color-obstacle','--color-bg',G,'Anello ostacolo su pagina'),
 ('--color-obstacle-shape','--color-element-halo',G,'Triangolo Grafite contro alone'),
 ('--color-facilitator','--color-element-halo',G,'Cerchio facilitatore contro alone'),
 ('--color-facilitator','--color-bg',G,'Cerchio facilitatore su pagina'),
 ('--color-service','--color-element-halo',G,'Quadrato servizio contro alone'),
 ('--color-service','--color-bg',G,'Quadrato servizio su pagina'),
 ('--color-on-element','--color-obstacle-shape',G,'Pittogramma nel triangolo'),
 ('--color-on-element','--color-facilitator',G,'Pittogramma nel cerchio'),
 ('--color-on-element','--color-service',G,'Pittogramma nel quadrato'),
 ('--marker-endpoint-bg','--color-map-land',G,'Marcatore P/A su fondo città'),
 ('--marker-endpoint-bg','--color-map-building',G,'Marcatore P/A su edifici'),
 ('--color-danger','--color-danger-surface',G,'Bordo sinistro avviso di errore'),
 ('--color-success','--color-surface',G,'Bordo sinistro conferma'),
 ('--switch-thumb-off','--switch-track-off',G,'Interruttore spento'),
 ('--switch-thumb-on','--switch-track-on',G,'Interruttore acceso'),
 ('--color-scrollbar-thumb','--color-scrollbar-track',G,'Barra di scorrimento'),
 ('--color-accent-control','--color-surface',G,'Caselle, radio, regolatore'),
]
# coppie informative: mostrano perché servono alone e bordo (non regole d'uso ammesse)
info = [
 ('--color-route','--color-map-building','Filo senza bordo su Cartone: vietato, da qui il bordo obbligatorio'),
 ('--color-route','--color-map-land','Filo senza bordo su fondo città'),
 ('--color-facilitator','--color-map-building','Cerchio senza alone su Cartone: vietato, da qui l\'alone'),
 ('--color-obstacle','--color-map-building','Anello senza alone su Cartone'),
 ('--color-element-halo','--color-map-building','Alone su Cartone (decorativo: il contrasto lo porta la forma contro l\'alone)'),
 ('--color-obstacle','--color-obstacle-shape','Anello contro triangolo: il confine non porta contrasto'),
 ('--color-success','--color-surface-muted','Verde varco su fondo città: testo vietato'),
 ('--color-text-muted','--color-surface-pressed','Testo secondario su Cartone: vietato'),
 ('--color-disabled-border','--color-surface','Bordo disabilitato (esente, 1.4.11)'),
]
rows=[]
for fg,bg,th,use in pairs:
    r = cr(hexof(fg),hexof(bg)); ok = r >= th
    if not ok: failures.append(f"contrasto {fg} su {bg} = {r:.2f} < {th}")
    rows.append(f"| {use} | `{fg}` {hexof(fg)} | `{bg}` {hexof(bg)} | {r:.2f}:1 | {'testo' if th==T else 'non testo'} ≥ {th:g} | {'passa' if ok else 'NON PASSA'} |")
inforows=[f"| {use} | `{fg}` {hexof(fg)} | `{bg}` {hexof(bg)} | {cr(hexof(fg),hexof(bg)):.2f}:1 |" for fg,bg,use in info]

# ---------- regole di livello ----------
for n in order:
    t = tier(n); refs = re.findall(r'var\((--[\w-]+)\)', tokens[n])
    for r in refs:
        if r not in tokens: failures.append(f"{n} punta a token inesistente {r}")
        elif t == 'component' and tier(r) == 'primitive': failures.append(f"componente {n} usa primitivo {r}")
    if t != 'primitive' and re.search(r'#[0-9a-fA-F]{3,6}\b|oklch\(|rgb\(', tokens[n]): failures.append(f"{n}: colore scritto a mano fuori dai primitivi")
base = strip_comments(base_path.read_text())
if '--oam-' in base: failures.append('base.css usa primitivi --oam-*')
if re.search(r'#[0-9a-fA-F]{3,6}\b|oklch\(|rgb\(', base): failures.append('base.css contiene colori scritti a mano')
for r in set(re.findall(r'var\((--[\w-]+)\)', base)):
    if r not in tokens: failures.append(f"base.css usa token inesistente {r}")

# ---------- JSON W3C ----------
def w3c(n):
    v = tokens[n]; m = re.fullmatch(r'var\((--[\w-]+)\)', v)
    tok = {}
    if m: tok['$value'] = '{'+tier(m[1])+'.'+m[1][2:]+'}'
    elif v.startswith('oklch('): tok['$value'] = parse_oklch(v); tok['$type']='color'; tok['$extensions']={'org.openaccessmap.css':v}
    elif re.fullmatch(r'-?[\d.]+(px|rem)', v): tok['$value']=v; tok['$type']='dimension'
    elif v=='0' and 'radius' in n: tok['$value']='0px'; tok['$type']='dimension'
    elif re.fullmatch(r'[\d.]+ms', v): tok['$value']=v; tok['$type']='duration'
    elif v.startswith('cubic-bezier'): tok['$value']=[float(x) for x in re.findall(r'[\d.]+', v)]; tok['$type']='cubicBezier'
    elif '"' in v: tok['$value']=[x.strip().strip('"') for x in v.split(',')]; tok['$type']='fontFamily'
    elif re.fullmatch(r'[1-9]00', v) and 'weight' in n: tok['$value']=int(v); tok['$type']='fontWeight'
    elif re.fullmatch(r'[\d.]+', v): tok['$value']=float(v) if '.' in v else int(v); tok['$type']='number'
    else: tok['$value']=v; tok['$extensions']={'org.openaccessmap.css':v}  # clamp/calc/percentuali: valore CSS
    if n in derived: tok['$description']='[derivato] non presente in docs/design.md'
    return tok
doc = {'$description':'OpenAccessMap, sistema «Plastico» 1.0.0. Generato da frontend/src/styles/tokens.css (fonte unica) con ops/design_tokens_check.py --write-json. Riferimenti {livello.nome} = var(--nome). Valori clamp/calc/percentuali senza $type: sono valori CSS in $extensions.',
       'primitive':{}, 'semantic':{}, 'component':{},
       '$extensions':{'org.openaccessmap.reducedMotion':{'semantic.motion-duration-panel':'0ms','semantic.motion-duration-map':'0ms','attivazione':'prefers-reduced-motion: reduce oppure [data-motion="reduce"]; [data-motion="full"] ripristina'}}}
for n in order: doc[tier(n)][n[2:]] = w3c(n)
if '--write-json' in args: json_path.write_text(json.dumps(doc, ensure_ascii=False, indent=2)+'\n')
# coerenza CSS <-> JSON
if json_path.exists():
    j = json.loads(json_path.read_text())
    for n in order:
        if j.get(tier(n),{}).get(n[2:]) != w3c(n): failures.append(f"JSON non allineato: {n}")
    # controllo indipendente: ogni alias del JSON, risolto fino al valore, = valore CSS risolto
    def jres(t,k,depth=0):
        v = j[t][k]['$value']
        if isinstance(v,str) and v.startswith('{'):
            t2,k2 = v[1:-1].split('.',1); return jres(t2,k2,depth+1)
        return v
    for n in order:
        cssv = resolve(n); cssv = parse_oklch(cssv) or cssv
        jv = jres(tier(n), n[2:])
        if isinstance(jv,list) or isinstance(jv,(int,float)): continue  # famiglie, curve, numeri: confrontati sopra
        if str(jv) != cssv and not (cssv=='0' and jv=='0px'): failures.append(f"alias JSON risolto diverso dal CSS: {n} {jv} != {cssv}")
    untyped = [n for n in order if '$type' not in w3c(n) and not tokens[n].startswith('var(')]
    print(f"token senza $type (valori CSS clamp/calc/percentuali): {len(untyped)}: {', '.join(untyped)}", file=sys.stderr)
    for t in ('primitive','semantic','component'):
        for k in j.get(t,{}):
            if '--'+k not in tokens: failures.append(f"JSON ha token non in CSS: {t}.{k}")
else: failures.append('docs/design-tokens.json assente')
# coerenza DESIGN.md: ogni esadecimale citato deve essere nella palette
if design_md.exists():
    pal = {hexof(n) for n in order if n.startswith('--oam-color-')}
    for h in set(re.findall(r'#[0-9A-Fa-f]{6}\b', design_md.read_text())):
        if h.upper() not in pal: failures.append(f"DESIGN.md cita {h} fuori dalla palette")

if '--table' in args:
    print('| Uso | Primo piano | Fondo | Rapporto | Soglia | Esito |\n|---|---|---|---|---|---|'); print('\n'.join(rows))
    print('\nCoppie informative (non ammesse come uso; spiegano bordo e alone obbligatori):\n')
    print('| Situazione | Primo piano | Fondo | Rapporto |\n|---|---|---|---|'); print('\n'.join(inforows))
print(f"\n{len(order)} token; {len(pairs)} coppie verificate; {len(failures)} errori", file=sys.stderr)
for f in failures: print('ERRORE', f, file=sys.stderr)
sys.exit(1 if failures else 0)
