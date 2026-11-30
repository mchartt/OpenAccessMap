# OpenAccessMap: dominio, utenti, funzionalità

Verificato il 2026-11-30 su `upstream/main@05db4db`, eseguendo l'app in locale con OTP e ORS reali.

## Che cos'è [VERIFICATO]
Pianificatore di percorsi urbani **accessibili** per **Milano** (progetto Politecnico di Milano).
Calcola il percorso migliore tra due punti tenendo conto delle esigenze di mobilità dell'utente e
gli mostra tutto ciò che serve per decidere: tragitto, mezzi pubblici accessibili, ostacoli lungo i
tratti a piedi con link a Street View, stazioni diventate inaccessibili nell'ultima ora.

- Trasporto pubblico: **OpenTripPlanner 2.7.0** su GTFS ATM Milano + OSM (`MyMilan.osm.pbf`).
- Tratti a piedi: **OpenRouteService** (API remota HeiGIT, profilo `foot-walking`).
- Ostacoli/facilitatori/infrastrutture: estratti da OSM con Overpass (`data/ORS_data/fromOSM.json`,
  15.115 elementi) + dati "comunitari" di prova (`customData.json`, 2 elementi).
- Accessibilità ascensori metro in tempo (quasi) reale: scraper esterno
  `Alberto-Pini-Polimi/ISB_ATM-scraper` (`stations.json`), integrato ogni ora in produzione con lo scheduler Docker (`hourlyMonitor.py`; in sviluppo locale non gira)
  e nel GTFS ogni 4 ore (`serverRoutine.sh`).
- Geocoding indirizzi: Nominatim (OSM), limitato all'Italia.

## Elementi della mappa [VERIFICATO]
Tre tipi (`ORS_utility.TipoElemento`): **Barriera**, **Facilitatore**, **Infrastruttura**.
Ogni elemento dichiara per quali problemi di mobilità vale (`barrieraPer`, `facilitatorePer`,
`infrastrutturaPer`) tra: **Motoria, Visiva, Uditiva, Multiple, Altre** (`ProblemiMobilità`).
Categorie in `fromOSM.json`: Panchina 6345, Bordo marciapiede 3599, Bar 1906,
Attraversamento pedonale 1782, Fontana 915, Bagno 395, Ascensore 173.
Ogni elemento ha `id, nome, descrizione, autore, ranking (0-100), immagine, coordinateCentroide`.
Icone SVG: `barriera`, `facilitatore`, `infrastruttura`, `salire`, `scendere`.

## Parametri della ricerca [VERIFICATO]
- Origine e destinazione: indirizzo geocodificato **oppure** preferito salvato.
- `wheelchair` (sedia a rotelle, default attivo): OTP evita mezzi e fermate non accessibili
  (costo 60000 in `router-config.json`, `onlyConsiderAccessible: false`: evitati, non esclusi), mostra ostacoli e
  stato accessibilità stazioni; per i tratti a piedi il backend prova fino a 3 ricalcoli ORS
  evitando i poligoni (buffer 15 m) attorno alle barriere trovate.
- `on_foot`: nessun mezzo pubblico.
- `speed`: velocità 0-10 km/h (slider, default 5) convertita in m/s.
- Opzione "salva nei preferiti" con etichetta, per origine e destinazione.

## Utenti [ASSUNZIONE, da validare con il team]
- Persone in sedia a rotelle o con mobilità ridotta (caso primario: default `wheelchair=on`).
- Persone con disabilità visive/uditive (previste dal modello dati, non ancora sfruttate dal routing:
  il parametro `mobility_problem` dell'utente è salvato ma **non usato** nel calcolo).
- Accompagnatori, caregiver, anziani, genitori con passeggino.
- Valutatori accademici (rotta `/debug-route` "per il prof", 6 percorsi dimostrativi senza login).

## User journey attuale [VERIFICATO in browser]
1. `/` → redirect a `/login` (anonimo) o `/dashboard` (autenticato).
2. Login (username + password). In fondo: menu "percorsi di debug" 1-6 utilizzabile senza account.
3. Registrazione: username, email, password, "problema di mobilità" (testo libero, opzionale)
   → redirect a login (nessun login automatico, nessun onboarding).
4. Dashboard (pagina unica, lunga): Origine e Destinazione (metodo Indirizzo/Preferito, campo +
   bottone "Cerca", lista risultati cliccabili, conferma), mappa Leaflet di anteprima con i punti,
   Parametri, elenco Preferiti, bottone "Calcola percorso" (POST classico, pagina bloccata 3-6 s).
5. Risultato: mappa folium in iframe (linee mezzi colorate e tratteggiate per tipo, marker
   sali/scendi con etichetta "Stazione accessibile!" o avviso, marker ostacoli/facilitatori con
   popup + link Street View, livelli OSM/satellite), tabella segmenti (tipo, orari, durata,
   partenza, arrivo, linea), riepilogo parametri della query. Bottone "Nuova ricerca".
6. Logout.

## Funzionalità previste dal team, non ancora presenti [VERIFICATO nel README]
- Contributo comunitario: utenti che aggiungono barriere, facilitatori, infrastrutture
  (struttura dati già pronta: `autore`, `ranking`, `customData.json`).
- Funzioni DB già scritte ma non esposte: `delete_favourite`, `update_favourite`, `get_user_by_id`.
- `deduplicatePatterns` (WIP), `numberOfPatterns=1` (alternative di percorso non ancora mostrate).

## Ambito geografico
Solo area di Milano (OSM e GTFS locali). Fuori area: errore "Percorso troppo fuori da Milano".
