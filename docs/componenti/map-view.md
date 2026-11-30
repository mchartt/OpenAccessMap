# MapView

**Scopo**: mostrare il percorso sulla mappa (risultato) o i punti scelti (anteprima). Una facciata
con tre strategie di disegno: **2D** (MapLibre, predefinita), **3D** (MapLibre `fill-extrusion` +
livello three.js per omino e filo), **ripiego folium** (iframe della mappa del backend). **Non
usarla** come unica fonte di informazione: tutto è anche in LegList ed ElementList.

## Anatomia
Link «Salta la mappa, vai alle tappe» (prima della mappa) · gruppo «2D / 3D» · gruppo «Stradale /
Satellite» (fuori dalla mappa) · area mappa (raggio 0, altezza minima 20 rem, dimensione fissa) ·
comandi a pulsanti (zoom; in 3D ruota, inclina, «Torna alla vista iniziale») · attribuzione
(«© OpenStreetMap contributors», ed Esri con il satellite) · legenda testuale.

Stile «gesso»: fondo Base, edifici Cartone, strade Bianche con bordo Cartone. Filo Filo con bordo
Grafite 2 px per lato (4 px a piedi, 10 px in mezzo). Segnali da ElementMarker (32 px, alone Bianco, priorità
ostacoli > facilitatori > servizi in sovrapposizione); Partenza e Arrivo cerchio Grafite con
bersaglio e bandiera, mai coperti.

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `mode` | `"preview" \| "result"` | `"result"` |
| `result` | `{route, elements}` (geometria, tappe, elementi) o punti dell'anteprima | `null` |
| `view` | `"2d" \| "3d"` | `"2d"` |
| `basemap` | `"street" \| "satellite"` | `"street"` |
| `focus` | tappa o elemento da inquadrare | percorso intero |
| `label` | nome accessibile («Mappa del percorso da … a …») | obbligatorio |
| `on` | gestori `{selectElement, retry, viewChange, basemapChange}` | — |

## Varianti (stesso contratto, Strategy)
| Variante | Quando | Note |
|---|---|---|
| 2D | predefinita | tratti a piedi e mezzi distinti per spessore |
| 3D | scelta «3D» | disabilitata con motivo «Vista 3D non disponibile su questo dispositivo» senza WebGL o senza geometria [FASE 4]; ogni gesto ha un pulsante |
| folium | l'adattatore non fornisce la geometria | iframe con titolo «Mappa del percorso» + avviso che gli elementi della mappa sono anche in elenco [FASE 4] |

## Stati
| Stato | Cosa vede l'utente |
|---|---|
| vuoto (anteprima) | mappa di Milano non interattiva con «Scegli partenza e arrivo per vederli qui.» |
| un punto / due punti (anteprima) | punti inquadrati; legenda «P = Partenza: …, A = Arrivo: …» |
| caricamento | area di dimensione fissa e «Carico la mappa…»; tappe ed elementi già leggibili sotto |
| successo | percorso intero inquadrato |
| errore | «La mappa non si è caricata. Tappe, ostacoli e stazioni sono elencati qui sotto.» + «Riprova». Anteprima: «Mappa non disponibile, gli indirizzi scelti sono scritti qui sopra.» |
| disabilitato | 3D senza WebGL o senza dati, con motivo |
| tappa selezionata | la mappa inquadra la tappa (600 ms; istantaneo con movimento ridotto) |
| passaggio / fuoco / premuto | dei pulsanti di comando (Button secondary 44 px) |

## Tastiera e lettore di schermo
La mappa non è una trappola di fuoco ed è facoltativa. Nome accessibile dalla prop `label`.
Comandi di zoom etichettati in italiano. Gruppi 2D/3D e Stradale/Satellite come pulsanti con
`aria-pressed`. Con movimento ridotto: nessun volo, nessuna rotazione automatica; la camera si muove
solo con i comandi.

## Satellite
Su fondo satellite il bordo Grafite del filo può avere poco contrasto su zone scure: l'alone Bianco
dei marcatori resta; per il filo vedi punto aperto in DESIGN.md (verifica con foto reali in costruzione).

## Token
`--map-*`, `--sign-*`, `--motion-duration-map`, `--z-map-controls`.

## Esempio
```tsx
<MapView mode="result" result={{ route: percorso, elements: elementi }} on={{ selectElement: apriScheda, retry: ricarica }}
         label="Mappa del percorso da Politecnico a Duomo" />
```
