import sys, os, json, contextvars, re
sys.path.insert(0, '/home/user/OpenAccessMap/app'); os.chdir('/home/user/OpenAccessMap')
os.environ.setdefault('ORS_API_KEY','proxy-injected'); os.environ['DATABASE_PATH']='/home/user/oam-runtime/data/spike.db'
import maps
from flask import Blueprint, jsonify, template_rendered, get_flashed_messages, request
current = contextvars.ContextVar('rec', default=None)
class RecordingMap(maps.Map):
    def __init__(s,*a,**k):
        super().__init__(*a,**k); s.rec={"walk":[],"transit":[],"elements":[]}
        lst=current.get()
        if lst is not None: lst.append(s)
    def aggiungiPercorso(s,p,descrizione="Percorso a piedi"):
        s.rec["walk"].append(len(p.coordinate_della_polyline)); return super().aggiungiPercorso(p,descrizione)
    def aggiungiMezzoPubblico(s,inizio,fine,nome_inizio,nome_fine,tipologia_mezzo,nome_linea,traccia,dati_accessibilita=True):
        s.rec["transit"].append({"mode":tipologia_mezzo,"line":nome_linea,"track_len":len(traccia or "")})
        return super().aggiungiMezzoPubblico(inizio,fine,nome_inizio,nome_fine,tipologia_mezzo,nome_linea,traccia,dati_accessibilita)
    def aggiungiBarriereFacilitatoriInfrastrutture(s,b,f,i):
        s.rec["elements"]+= [("B",e.nome) for e in b]+[("F",e.nome) for e in f]+[("I",e.nome) for e in i]
        return super().aggiungiBarriereFacilitatoriInfrastrutture(b,f,i)
maps.Map = RecordingMap
import main
app = main.app
bp = Blueprint('bridge', __name__, url_prefix='/api/v1')
@bp.post('/route')
def route():
    maps_made=[]; tok=current.set(maps_made); captured={}
    def on_render(sender, template, context, **extra):
        captured['template']=template.name; captured['ctx']={k:context.get(k) for k in ('resultData','inputQueryVars')}
    template_rendered.connect(on_render, app)
    try:
        resp = app.view_functions['dashboard']()
    except SystemExit:
        return jsonify(error="otp_timeout"), 503
    finally:
        template_rendered.disconnect(on_render, app); current.reset(tok)
    flashes = get_flashed_messages(with_categories=True)
    if not isinstance(resp, str):
        return jsonify(status="redirect", location=resp.headers.get('Location')), 401
    if captured.get('template')=='result.html':
        return jsonify(status="ok", legs=captured['ctx']['resultData'], query=captured['ctx']['inputQueryVars'], recorded=[m.rec for m in maps_made], flashes=flashes, html_len=len(resp))
    return jsonify(status="error", template=captured.get('template'), flashes=flashes), 422
app.register_blueprint(bp)

c = app.test_client()
print('no session:', c.post('/api/v1/route', data={}).status_code)
c.post('/signup', data={'username':'spk','email':'spk@example.org','password':'Spike-12345'})
c.post('/login', data={'username':'spk','password':'Spike-12345'})
form={'from_mode':'manual','from_lat':'45.4667204','from_lon':'9.1653304','to_mode':'manual','to_lat':'45.453304','to_lon':'9.2305929','wheelchair':'on','speed':'5','save_to':'on','to_label':'Ortomercato'}
r=c.post('/api/v1/route', data=form); j=r.get_json()
print(r.status_code, j['status'], [ (l['mode'],l.get('line_name')) for l in j['legs']], j['recorded'], j['flashes'])
r=c.post('/api/v1/route', data={**form,'from_lat':'41.9','from_lon':'12.49'}); print('roma:', r.status_code, r.get_json())
print('fav saved:', [f['label'] for f in main.get_user_favourites(main.get_connection(), main.get_user_by_username(main.get_connection(),'spk')['id'])])
