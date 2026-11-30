# Esempi reali (`/debug-route?path_id=1..6`) e categorie degli elementi

Verificato il 2026-11-30 alle ~16:20 ora di Milano, stack locale con dati del repo `05db4db`.

## Avvertenza principale [VERIFICATO]
Gli esempi hanno origine, destinazione e parametri fissi, ma **il risultato dipende dall'ora**:
OTP calcola sull'ora corrente (`get_now_local_iso`). Esempio: il README mostra l'esempio 2 con la
metro verso Lima; oggi esce Centrale FS → Loreto con la M2. Quindi:
- i nomi degli esempi descrivono **partenza, arrivo e parametri**, mai l'esito;
- testi e scene della copertina non devono promettere un esito preciso di un esempio.

## Parametri (da `app/main.py`) ed esito osservato
| # | Da → A (coordinate nel codice) | Parametri | Esito osservato 2026-11-30 | Elementi sul percorso |
|---|---|---|---|---|
| 1 | zona Stazione Centrale → zona Lima | sedia a rotelle, mezzi ammessi, 5 km/h | solo a piedi, 20 min | 9 bordi marciapiede, 5 fontane, 1 bar |
| 2 | come 1 | sedia a rotelle, mezzi ammessi, **1 km/h** | a piedi 34 min + M2 Centrale FS→Loreto 5 min + a piedi 38 min; 2 fermate etichettate "accessibile" dal backend (etichetta non affidabile, bug n. 6) | 4 bordi marciapiede, 2 fontane |
| 3 | centro (zona Duomo/Cordusio), tragitto breve | sedia a rotelle, **solo a piedi**, 5 km/h | a piedi 6 min | 4 panchine, 2 bordi marciapiede |
| 4 | centro (zona Brera/Cairoli → Duomo) | sedia a rotelle, mezzi ammessi, 5 km/h | a piedi 11 min (il commento nel codice dice "con mezzi", l'etichetta "centro tra tanti ostacoli") | 3 bordi marciapiede |
| 5 | zona Baracca → zona Ortomercato | sedia a rotelle, mezzi ammessi, 5 km/h | a piedi 15 min + tram 16 36 min + a piedi 12 min; 2 fermate etichettate "accessibile" dal backend (etichetta non affidabile, bug n. 6) | 1 bordo, 1 fontana, 1 bar |
| 6 | come 5 | sedia a rotelle, **solo a piedi**, 5 km/h | a piedi 78 min | 40 panchine, 5 fontane, 4 bagni, 4 bar, 3 bordi |

Nota: la velocità di questi esempi è passata in m/s ma mostrata come km/h dal template attuale.

## Categorie degli elementi in `fromOSM.json` [VERIFICATO, conteggi]
| Nome | Ruolo nei dati | Per chi |
|---|---|---|
| Bordo marciapiede | **barriera** (3302) o **facilitatore** se ribassato (296) | motoria (barriera), visiva (alcuni facilitatori) |
| Attraversamento pedonale | **facilitatore** (1347, segnali per non vedenti) o **barriera** (435) | visiva |
| Ascensore | **facilitatore** (173) | motoria |
| Panchina (6345), Fontana (915), Bar (1906), Bagno (395) | **infrastruttura** | motoria/visiva/uditiva secondo il tipo |

Conseguenza per l'interfaccia: "Infrastruttura" = punti utili lungo il percorso (sosta, acqua,
bagno, bar). Nome proposto nell'interfaccia: **"Servizi lungo il percorso"**; "ostacolo" per
barriera, "aiuto" o "facilitatore" per facilitatore (scelta in `docs/ux.md` §10).
