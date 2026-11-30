# Backend: architettura, contratto, dipendenze implicite

Verificato il 2026-11-30 su `upstream/main@05db4db`. Il contratto macchina-leggibile è in
`docs/contract/backend-contract.json` (generato da `ops/contract_snapshot.py`): questo file spiega
il significato, lo snapshot dice i dettagli esatti.

## Componenti [VERIFICATO]
```
Browser ──HTTP──> Flask app/main.py (porta 5000, Jinja server-side, sessione cookie)
                    │  /api/geocode ──> Nominatim (nominatim.openstreetmap.org)
                    │  POST /dashboard, /debug-route
                    ▼
                 router.route(from, to, on_foot, wheelchair, walkSpeed)
                    ├─ OTP_routing.route_OTP ──> OTP 2.7.0 GraphQL Transmodel v3 (:8080)
                    ├─ per ogni tratto mezzo: maps.Map.aggiungiMezzoPubblico
                    │     + legge data/OTP_data/inaccessible_stations_till_last_GTFSzip_file_update.txt
                    └─ per ogni tratto a piedi: ORS_routing.calculateWalkingLegAndAddResultToMap
                          ├─ ORS api.heigit.org (solo se OTP non fornisce la polyline, o per ricalcoli)
                          └─ data/ORS_data/*.json -> barriere/facilitatori/infrastrutture nel buffer
                    ▼
                 (maps.Map [folium], resultData [lista dict])
                    ▼
                 result.html: <iframe srcdoc="{{ HTML folium completo }}"> + tabella
SQLite (DATABASE_PATH): users, favourites
Scheduler (Docker ofelia): hourlyMonitor.py ogni ora, serverRoutine.sh ogni 4 h (rebuild grafo)
```

## Contratto HTTP [VERIFICATO con tests/compat/backend_contract_test.py, 12/12]
| Rotta | Metodi | Input | Output |
|---|---|---|---|
| `/` | GET | sessione | 302 → `/dashboard` o `/login` |
| `/login` | GET, POST | form `username`, `password` | 302 → `/dashboard` + flash success; errore: 200 `login.html` + flash error |
| `/signup` | GET, POST | form `username`, `email`, `password`, `mobility_problem` (opz.) | 302 → `/login`; errori come flash |
| `/logout` | GET | — | 302 → `/login` |
| `/dashboard` | GET | sessione (altrimenti 302 login) | `dashboard.html` con `user{id,username}`, `favourites[]` (Row: `id,label,latitude,longitude,...`) |
| `/dashboard` | POST | `from_mode` (manual/favourite), `from_lat`, `from_lon`, `from_favourite`, `save_from`, `from_label`; idem `to_*`; `wheelchair`="on", `on_foot`="on", `speed` (km/h, float) | `result.html` con `result` (HTML folium), `resultData[]`, `inputQueryVars{from_coordinates,to_coordinates,on_foot,wheelchair,speed,dateTime}`; errore: `dashboard.html` + flash |
| `/api/geocode?q=` | GET | `q` | 200 `[{label,lat,lon}]` (max 5, Italia); errore 500 `{"error": "..."}` |
| `/debug-route?path_id=1..6` | GET | nessun login | `result.html` (velocità passata in m/s, mostrata come km/h: bug) |

`resultData[i]`: `mode` (FOOT/BUS/TRAM/METRO/RAIL...), `distance` (m), `start_name`, `end_name`,
`start_time`, `end_time` ("HH:MM"), `duration` (secondi), `line_name` (solo mezzi).
Flash: categorie `error`, `success`. Sessione: `user_id`, `username`.

## Dipendenze implicite (rischi per il frontend) [VERIFICATO]
1. **Il percorso non esce come dato strutturato.** Geometria, marker, ostacoli, stato stazioni
   esistono solo dentro l'HTML folium. Una mappa 3D o personalizzata richiede questi dati in
   forma strutturata: oggi non c'è un endpoint. Vedi `richieste-al-backend.md`.
2. **Folium carica 6 CDN** (cdn.jsdelivr.net, cdnjs.cloudflare.com, code.jquery.com,
   tile.openstreetmap.org, server/services.arcgisonline.com). Senza jQuery lo script folium si
   interrompe: niente fitBounds e niente marker (osservato in locale). CSP o host bloccati
   rompono la mappa risultato.
3. **Rendering server-side Jinja**: ogni template del backend (`base.html` e figli) è anche UI.
   Ogni commit upstream su `app/templates/` o `app/static/style.css` è potenziale conflitto.
4. **POST classico bloccante**: il calcolo (3-6 s osservati, fino a 3 min di attesa OTP) non ha
   stato di avanzamento; errori arrivano come flash con traceback completo nel testo.
5. **Nomi dei campi form = contratto** (incluso `{prefix}_lat/_lon` costruito dinamicamente).
6. **Stazioni inaccessibili**: confronto per **nome** stazione con file di testo; mostrato solo
   nel testo dell'etichetta folium. **Bug verificato**: il controllo non scatta mai (`"metro"` contro
   `"METRO"`) e i nomi non coincidono tra scraper e OTP: oggi ogni fermata risulta "Stazione
   accessibile!". L'evitamento delle fermate non accessibili invece funziona in OTP tramite i flag
   GTFS (aggiornati alla ricostruzione del grafo). Vedi `richieste-al-backend.md` n. 6.
7. **Orari**: gli orari delle tappe (`start_time`/`end_time`) sono ora locale di Milano; `inputQueryVars.dateTime` è davvero UTC (`OTP_routing.get_now_local_iso` converte in UTC): il frontend lo converte in Europe/Rome.
8. `mobility_problem` dell'utente non influenza il routing; i preferiti non si possono
   modificare/cancellare da UI.
9. `/debug-route` è parte del prodotto attuale (demo senza account): non va perso.

## Comportamenti verificati rilevanti per la UX (2026-11-30, lettura di app/main.py)
- I preferiti spuntati vengono salvati **prima** del calcolo: restano anche se il calcolo fallisce.
- Ogni `RuntimeError` del routing (ORS chiave/nessun percorso, OTP senza itinerari) è mostrata con
  il prefisso fisso "Percorso troppo fuori da Milano: " seguito dal messaggio vero: il frontend
  deve classificare l'errore dal testo dopo il prefisso, non dal prefisso.
- Altri prefissi: "Errore generico durante il routing:" (con traceback), "Errore nel rendering
  della mappa:", "Errore imprevisto:", "Label FROM/TO già esistente tra i preferiti."
- Se OTP non risponde per 3 minuti, `attendi_otp` chiama `sys.exit(1)` dentro la richiesta
  (nessun flash): il frontend vede un errore generico o una connessione chiusa.
- `/debug-route` in errore risponde **200** con `login.html` e flash "Errore nel rendering della mappa: ...": l'esito si riconosce dalla presenza del risultato, non dal codice HTTP.
- Sessione scaduta: `POST /dashboard` senza sessione → 302 a `/login`, dati del modulo persi.

## Difetti osservati nell'app attuale (non da correggere nel backend; da gestire nel frontend o segnalare)
- Durata in tabella `(17:12 min)` = minuti:secondi etichettati "min".
- Velocità debug mostrata `1.3888888 km/h` (m/s formattati come km/h).
- Testi misti IT/EN ("Origin", "Destination", "Non voi prendere").
- `/api/geocode` restituisce 500 su errori Nominatim transitori: il frontend deve ritentare.
- Tabella: icona solo "♿" per i tratti a piedi in modalità wheelchair, TRAM/RAIL senza etichetta.

## Esecuzione
Docker Compose ufficiale: `python-app` (Flask), `otp`, `otp-builder`, `scheduler` (ofelia) con
volume host **assoluto** `/opt/openaccessmap/data`. In sviluppo usiamo `ops/dev-up.sh` (stessi
componenti senza Docker). Vedi `procedura-avvio.md`.
