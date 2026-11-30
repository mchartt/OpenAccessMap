import sys, json, os
sys.path.insert(0, '/home/user/OpenAccessMap/app')
os.environ.setdefault('ORS_API_KEY','proxy-injected')
import maps, router

class RecordingMap(maps.Map):
    def __init__(self, *a, **k):
        super().__init__(*a, **k); self.rec = {"walk": [], "transit": [], "elements": []}
    def aggiungiPercorso(self, percorso, descrizione="Percorso a piedi"):
        self.rec["walk"].append({"coords": percorso.coordinate_della_polyline[:3], "n": len(percorso.coordinate_della_polyline)})
        return super().aggiungiPercorso(percorso, descrizione)
    def aggiungiBarriereFacilitatoriInfrastrutture(self, barriere, facilitatori, infrastrutture):
        for kind, lst in (("barriera",barriere),("facilitatore",facilitatori),("infrastruttura",infrastrutture)):
            for e in lst: self.rec["elements"].append({"kind":kind,"id":e.id,"nome":e.nome,"c":e.coordinate_centroide})
        return super().aggiungiBarriereFacilitatoriInfrastrutture(barriere, facilitatori, infrastrutture)
    def aggiungiMezzoPubblico(self, inizio, fine, nome_inizio, nome_fine, tipologia_mezzo, nome_linea, traccia, dati_accessibilita=True):
        self.rec["transit"].append({"from":nome_inizio,"to":nome_fine,"mode":tipologia_mezzo,"line":nome_linea})
        return super().aggiungiMezzoPubblico(inizio, fine, nome_inizio, nome_fine, tipologia_mezzo, nome_linea, traccia, dati_accessibilita)

maps.Map = RecordingMap
m, data = router.route({'coordinates': {'latitude': 45.4667204, 'longitude': 9.1653304}}, {'coordinates': {'latitude': 45.453304, 'longitude': 9.2305929}}, False, True, 5/3.6)
print(type(m).__name__, len(m.getMappaInHTML()))
print(json.dumps({k:(v if k!="elements" else v[:3]) for k,v in m.rec.items()}, ensure_ascii=False, indent=1)[:1500])
print("elements:", len(m.rec["elements"]))
