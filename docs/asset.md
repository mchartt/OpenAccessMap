# Asset: OpenAccessMap (redesign del frontend)

Il registro completo e leggibile dalle macchine è `asset/manifest.json`. Qui il piano.
Regola delle fonti applicata: niente foto di persone o luoghi generate (sarebbero ingannevoli e
"AI slop"); immagini **renderizzate da dati reali** (OpenStreetMap + percorso reale del backend) e
grafica **disegnata** da noi. Costo totale: 0 €.

| ID | Cosa | Dove si usa | Fonte | Strumento | Stato | Licenza |
|---|---|---|---|---|---|---|
| logo-orizzontale, logo-negativo, marchio | Logo con nome in tracciati | intestazione, piè di pagina | disegnato | `asset/script/logo.py` | pronto | logo del progetto; Archivo OFL |
| favicon (SVG, PNG 32/180/192/512) | Percorso a gomito con due fermate | `<head>`, manifest web | disegnato | `logo.py` + `raster.js` | pronto | logo del progetto |
| condivisione | 1200×630 per i social | og:image | disegnato su render | `raster.js` | pronto | OSM ODbL + OpenMapTiles |
| copertina-plastico | Plastico 3D con il percorso (LCP della copertina) | copertina | render da dati reali | `render-gesso.html` | pronto (WebP/AVIF 390-1920) | OSM ODbL + OpenMapTiles |
| capitolo-1…4 | Immagini statiche dei 4 capitoli | copertina con movimento ridotto o senza WebGL | render da dati reali | `render-gesso.html` | pronto (WebP/AVIF 390-1920) | OSM ODbL + OpenMapTiles |
| pittogrammi | Sprite di segnali e pittogrammi | mappa, linee, elenchi, legenda | disegnato | SVG a mano | pronto | disegni originali |
| font-archivo, font-atkinson | Caratteri | tutto il sito | stock aperto | Fontsource (self-hosted) | da installare in fase 7 | SIL OFL 1.1 |
| omino 3D | Figura in carrozzina e a piedi con bastone | scena della copertina | codice (three.js) | fase 7 | da costruire | nostro |
| video Remotion | Clip della scena | facoltativo | — | — | **tagliato** (ultimo nella linea di taglio approvata) | — |

Rigenerare tutto (dalla radice del repo, con lo stack non necessario):
```bash
/home/user/oam-runtime/venv/bin/python asset/script/logo.py
NODE_PATH=/opt/node-tools/node_modules node asset/script/render.js asset/originali/render cover:1600:760 cover:390:520 ch1:1200:800 ch2:1200:800 ch3:1200:800 ch4:1200:800
NODE_PATH=/opt/node-tools/node_modules node asset/script/raster.js
python3 <plugin>/shared/scripts/ottimizza-immagini.py asset/originali/render --uscita asset/ottimizzati/render --larghezze 390,768,1024,1440,1920 --qualita 72
```
`render.js` richiede `maplibre-gl` in `asset/script/node_modules` (in fase 7 arriva dal progetto
frontend) e la rete verso `tiles.openfreemap.org`.

## Mancano dalla persona
Nulla: nessuna foto o materiale personale richiesto.

## Costi sostenuti
0 €.

## Attribuzioni obbligatorie nel sito
"© OpenStreetMap contributors", "OpenMapTiles", "OpenFreeMap" su ogni mappa e immagine di mappa
(già incise nei render); crediti dei font (OFL) nella pagina Privacy e crediti.
