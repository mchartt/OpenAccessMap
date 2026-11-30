# ADR-002: Un "ponte" nel fork che espone JSON eseguendo il backend originale, senza modificarlo

- **Stato**: accettata nella strategia (persona, 2026-11-30: "adattatore subito, endpoint ufficiale quando esiste"; "usa quanto già sviluppato"); dettaglio tecnico proposto qui
- **Data**: 2026-11-30
- **Chi decide**: la persona, su proposta di Claude

## Contesto
Il backend (`app/`) risponde con pagine HTML Jinja: nessun JSON per calcolo, account e preferiti
(solo `/api/geocode`). Il percorso esiste solo come HTML folium. Le storie M5, M7, S1 richiedono
dati strutturati; M4 richiede errori classificati; M9 accesso automatico dopo la registrazione.
Il backend non si modifica e il team continua a cambiarlo: il rischio principale è la **deriva
silenziosa di comportamento** tra il backend e qualunque copia della sua logica.

Spike del 2026-11-30 (codice in `docs/adr/spike/`, foto in `docs/context/spike-maplibre-3d-duomo.png`):
1. una sottoclasse `RecordingMap(maps.Map)`, installata al posto di `maps.Map`, registra le
   chiamate semantiche (`aggiungiPercorso`, `aggiungiMezzoPubblico`, `aggiungiBarriereFacilitatoriInfrastrutture`)
   e lascia identico l'HTML del backend: ottenuti tratti a piedi con geometria, mezzi con linea e
   polyline, elementi tipizzati (barriera/facilitatore/infrastruttura) con id e coordinate;
2. chiamando **la vista originale** `app.view_functions['dashboard']` dentro una rotta del ponte,
   e catturando gli esiti con il segnale Flask `template_rendered` e i messaggi flash, si sono
   ottenuti: risultato (`resultData`, `inputQueryVars`), 401 senza sessione, errore "fuori Milano"
   classificato, preferito salvato dal codice del backend.

## Decisione
Pacchetto Python nuovo `bridge/` alla radice del fork (nessun file di `app/` toccato):
- **Esegue le viste originali** del backend (`dashboard`, `login`, `signup`, `logout`,
  `debug_route`, `api_geocode`) nel contesto della richiesta del ponte e ne traduce l'esito in
  JSON versionato (`/api/v1/...`). Nessuna logica di controllo duplicata.
- **Registra la mappa** con `RecordingMap` (sottoclasse che rispetta il contratto di `maps.Map`:
  principio di sostituzione) e collega l'istanza alla richiesta con una `contextvars.ContextVar`
  (sicuro con più thread).
- **Classifica gli errori** (testo del flash dopo il prefisso "Percorso troppo fuori da Milano: ")
  in codici di dominio stabili (`docs/ux.md` §8), con catena di regole.
- Intercetta `SystemExit` (`attendi_otp` dopo 3 minuti) → 503 `otp_unavailable`; **prima** di
  invocare `dashboard` fa un controllo rapido di OTP (timeout 3 s) e risponde subito 503 se non è
  pronto, così nessun thread resta occupato 3 minuti.

### Regole di sicurezza del ponte (dalla revisione di fase 4)
1. **Segnali**: un solo ricevitore di `template_rendered`, collegato **all'avvio**, che scrive in
   una `ContextVar` (o `flask.g`) della richiesta corrente; mai collegare/scollegare per richiesta
   (il segnale è globale: con più thread una richiesta riceverebbe il contesto di un'altra).
   Test obbligatorio: due calcoli in parallelo ricevono ciascuno i propri dati.
2. **Messaggi flash**: prima di ogni vista invocata `session.pop('_flashes', None)`; dopo la vista
   lettura diretta di `session['_flashes']` (non `get_flashed_messages`, che memorizza il primo
   risultato della richiesta); pulizia finale, così non ricompaiono in `/classic`. Solo la
   categoria `error` decide l'esito.
3. **Testi del backend**: il ponte tronca ogni testo prima di `"\nDettagli:"` e non invia mai al
   browser traceback o testo grezzo; il testo completo va solo nel log del server.
4. **Completezza della registrazione** (invarianti per metodo, verificati a ogni risposta):
   chiamate a `aggiungiPercorso` = chiamate a `aggiungiBarriereFacilitatoriInfrastrutture` =
   tappe FOOT di `resultData`; chiamate a `aggiungiMezzoPubblico` = tappe non FOOT. Abbinamento
   alle tappe **in ordine dentro ogni tipo** (`router` aggiunge prima tutti i mezzi e poi tutti i
   tratti a piedi). Se un invariante fallisce → `degraded: true` e ripiego (ADR-004); mai 0 ostacoli
   presentati come dato completo.
5. **Isolamento degli errori**: la registrazione in `RecordingMap` è racchiusa in `try/except`
   e chiama sempre `super()`: un errore del ponte non rompe il backend (anche `/classic`, che usa
   la stessa classe sostituita nel processo).
6. **CSRF**: i POST di `/api/v1` restano **form-encoded** (le viste originali leggono
   `request.form`: un corpo JSON le svuoterebbe) e richiedono l'intestazione `X-OAM-Client: 1`,
   più il controllo di `Origin` quando presente. Un modulo HTML di un altro sito non può impostare
   intestazioni proprie; un `fetch` da un'altra origine che la aggiunge scatena un preflight CORS
   che il ponte non approva mai.
7. **Limiti noti**: lo stato della stazione è calcolato dentro `aggiungiMezzoPubblico` leggendo un
   file e non passa negli argomenti (oltre al bug n. 6): M7 mostra "stato non disponibile". Le
   barriere evitate dai ricalcoli ORS non sono osservabili: S4 non è realizzabile con il ponte.
- Restituisce anche l'HTML folium del backend come **ripiego** (ADR-004).
- Quando il team aggiungerà un endpoint JSON ufficiale del percorso, si scrive un nuovo
  adattatore lato frontend e si ritira **solo la parte del ponte per il percorso**; accesso,
  registrazione, preferiti ed esempi restano sul ponte finché il team non li espone in JSON.

## Alternative considerate
| Alternativa | Pro | Contro | Perché no |
|---|---|---|---|
| Riscrivere nel ponte la logica di `/dashboard` chiamando `router.route` e le funzioni DB | Controllo totale | Duplica validazione, salvataggio preferiti, attesa OTP, errori: deriva silenziosa a ogni modifica del team | Rischio principale del progetto |
| Frontend che chiama le rotte HTML e legge l'HTML risultante | Nessun codice Python | Parsing fragile di template che cambiano; geometria e tipi non estraibili in modo affidabile | Dati incompleti, fragilità alta |
| Aspettare un endpoint JSON del team | Soluzione ufficiale | Tempi non controllabili, la persona ha chiesto di usare il backend così com'è | Blocca la consegna di gennaio |
| Modificare il backend | Semplice | Vietato | — |

## Conseguenze
- **Positive**: comportamento del backend sempre quello reale; dati reali e tipizzati; errori umani;
  il frontend dipende solo dal contratto `/api/v1` (Adapter + Facade).
- **Negative**: il ponte dipende da **dettagli interni** documentati: nomi delle viste, nomi e
  firme dei metodi di `maps.Map`, il fatto che `router` crei la mappa con `maps.Map()`, i nomi
  dei template (`result.html`) e delle variabili di contesto, i testi dei flash.
- **Modi di guasto e ripieghi**:
  - un metodo di `maps.Map` cambia nome → la registrazione resta vuota: il ponte lo rileva
    (`resultData` ha tappe ma nulla è registrato), marca la risposta `degraded: true` e il
    frontend usa la mappa folium (ADR-004); mai una mappa vuota presentata come completa;
  - un testo di errore cambia → codice `unknown` con messaggio generico (§8 di `ux.md`);
  - una vista cambia firma o nome → test del ponte rossi in `ops/compat-check.sh`.
- **Costi operativi**: 0 €.

## Compromesso accettato
Accoppiamento a dettagli interni del backend, reso visibile e controllato da test automatici,
in cambio di zero duplicazione della logica e nessuna modifica ai file del team.

## Come verificarla
- `ops/contract_snapshot.py` traccia rotte, campi, funzioni di `maps.py`/`router.py`, template,
  variabili di contesto, **testi dei flash** e **punti in cui viene creata `maps.Map`**: ogni
  cambiamento compare al controllo di inizio sessione.
- Test del ponte (fase 7) contro il backend reale: per ogni esempio `/debug-route` con tappe, la
  registrazione non è vuota; ogni ramo d'errore di `dashboard` produce il codice atteso.
- Compatibilità Python 3.10 (versione del Dockerfile del team): test eseguiti almeno una volta
  con un interprete 3.10 (`uv python install 3.10`) prima della consegna.
