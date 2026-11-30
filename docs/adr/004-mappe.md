# ADR-004: Mappe con MapLibre GL e tile OpenFreeMap (2D e 3D); mappa folium del backend come ripiego

- **Stato**: proposta
- **Data**: 2026-11-30
- **Chi decide**: la persona, su proposta di Claude

## Contesto
M5 (mappa del percorso, forme distinte), M14 (anteprima), M16 (stradale/satellite), S1 (3D sulla
città), S2 (mappa che segue la tappa). Budget 0 €, nessuna chiave. Policy d'uso dei tile OSM
(niente uso intensivo) e attribuzione obbligatoria. Accessibilità: ogni informazione anche in testo.
Spike del 2026-11-30 (`docs/adr/spike/03-maplibre-3d.html`, foto
`docs/context/spike-maplibre-3d-duomo.png`): MapLibre GL 6.20 con lo stile "liberty" di
OpenFreeMap mostra intorno al Duomo 219 edifici estrusi con altezze reali (4-65 m), senza chiave.

## Decisione
- **MapLibre GL JS** per tutte le mappe del frontend: 2D (inclinazione 0) e 3D (inclinazione,
  edifici `fill-extrusion`) con la **stessa libreria**; cambiare vista è una Strategy di camera e
  di livelli, non un altro componente.
- **Tile vettoriali OpenFreeMap** (gratuiti, senza chiave, uso consentito); satellite Esri
  World Imagery con attribuzione, come oggi nel backend (da riverificare i termini in fase 9).
- Elementi del percorso disegnati dai dati del ponte con un **registro per tipo** (Factory Method):
  ostacolo, facilitatore, servizio, salita/discesa, partenza/arrivo; forma + icona + etichetta,
  mai solo colore.
- **Ripiego**: se il ponte marca la risposta `degraded` o WebGL non è disponibile, si mostra la
  mappa folium del backend (HTML restituito dal ponte) in un iframe, più l'elenco testuale.

## Alternative considerate
| Alternativa | Pro | Contro | Perché no |
|---|---|---|---|
| Leaflet (come oggi) | Semplice, leggero | Niente 3D | Non copre S1 |
| deck.gl / three.js per la mappa | 3D molto ricco | Tile, etichette e interazione da costruire; peso | Più lavoro per lo stesso risultato |
| Mapbox GL / Google Maps 3D | Qualità alta | Chiavi, costi, termini | Budget 0 € |
| Solo iframe folium | Zero lavoro | Niente stile coerente, niente 3D, accessibilità limitata | Solo come ripiego |

## Conseguenze
- **Positive**: 2D e 3D coerenti, gratuiti, con dati reali; stile della mappa controllabile dal
  design system (fase 5).
- **Negative**: MapLibre richiede WebGL e pesa (~250 KB compressi): caricato solo sulle pagine con
  mappa, in un'isola separata.
- **Modi di guasto**: OpenFreeMap non raggiungibile → fondo mappa assente ma percorso ed elenco
  restano; WebGL assente → ripiego folium; dati incompleti → `degraded`.
- **Costi operativi**: 0 €.

## Compromesso accettato
Peso maggiore delle pagine con mappa, contenuto con caricamento separato, in cambio di un'unica
tecnologia per 2D e 3D.

## Come verificarla
Prova su telefono medio: ≥ 30 fps in 3D, INP ≤ 200 ms; Lighthouse ≥ 90 sulla pagina Risultato in 2D.
