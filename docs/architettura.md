# Architettura: OpenAccessMap (redesign del frontend)

Basata su `docs/brief.md`, `docs/obiettivi.md`, `docs/tipologia.md`, `docs/ux.md` e sui fatti
verificati in `docs/memoria/`. Decisioni significative negli ADR (`docs/adr/`).

## 1. Tecnologia in breve
| Decisione | Scelta | ADR |
|---|---|---|
| Frontend | Astro (statico) + isole React + TypeScript; contenuti con schemi zod | 001 (accettata) |
| Accesso al backend | Ponte Python nel fork che esegue le viste originali e registra la mappa | 002 |
| Servizio e indirizzi | Un solo processo e una sola origine: `/api/v1` ponte, `/classic` interfaccia attuale, resto frontend | 003 |
| Mappe | MapLibre GL + tile OpenFreeMap (2D e 3D); folium del backend come ripiego | 004 |
| Copertina | three.js + GSAP ScrollTrigger su scroll nativo; Remotion per video/immagini | 005 |
| Test | Vitest, `unittest`, Playwright, axe, Lighthouse, contratto statico | 006 |

Le tre "stanze" del progetto, che cambiano per motivi diversi:
- **contenuti** (testi dell'interfaccia, capitoli della copertina, nomi degli esempi): file in
  `frontend/src/content/`;
- **aspetto** (componenti, stili, design tokens): `frontend/src/components/`, `frontend/src/styles/`;
- **servizi** (come si parla con il backend): `frontend/src/services/` e `bridge/`.
Il backend del team (`app/`, `data/`, Docker) è una quarta stanza **che non tocchiamo**.

## 2. Struttura delle cartelle
```
OpenAccessMap/                      (fork)
├── app/, data/, Dockerfile, ...    BACKEND DEL TEAM: mai modificato
├── bridge/                         ponte Python (ADR-002, ADR-003)
│   ├── recording.py                RecordingMap: sottoclasse di maps.Map che registra i dati semantici
│   ├── invoke.py                   esegue una vista originale e cattura esito, template, contesto, flash
│   ├── errors.py                   catena di regole: testo del backend → codice di dominio
│   ├── serialize.py                oggetti registrati → JSON /api/v1 (schema versionato)
│   ├── api.py                      Blueprint /api/v1: session, signup, login, logout, favourites, route, examples, health
│   ├── wsgi.py                     punto d'ingresso: smista /api/v1, /api/geocode, /classic, statici
│   └── tests/                      unittest contro il backend reale
├── frontend/                       progetto Astro (ADR-001)
│   ├── src/pages/                  una pagina per voce della mappa del sito (solo composizione)
│   ├── src/layouts/                ossatura comune: salta al contenuto, navigazione, piè di pagina
│   ├── src/content/                testi e dati non tecnici, con schemi zod (copy, capitoli, esempi)
│   ├── src/domain/                 tipi di dato astratti con invarianti e funzioni pure (nessun I/O)
│   ├── src/services/               porte (interfacce) + adattatori + facciata
│   │   ├── ports.ts                contratti: RouteSource, Geocoder, Auth, Favourites, Examples, LocalStore
│   │   ├── adapters/bridge/        implementazioni su /api/v1 (oggi)
│   │   ├── adapters/local/         preferenze, profili, ultime ricerche, memento (archivio del browser)
│   │   └── index.ts                facciata: planRoute, searchPlaces, signUp, signIn, ...
│   ├── src/features/               isole interattive per compito
│   │   ├── planner/                Pianifica + stato del calcolo (State)
│   │   ├── result/                 Risultato: riepilogo, tappe, elementi, stampa
│   │   ├── map/                    MapView + strategie 2D/3D/folium + registro dei marker
│   │   ├── onboarding/             Benvenuto (percorso guidato)
│   │   ├── auth/                   moduli di accesso e registrazione
│   │   └── cover/                  scena della copertina (Mediator + capitoli Strategy)
│   ├── src/components/             componenti di interfaccia riusabili (pulsanti, campi, avvisi)
│   ├── src/styles/                 design tokens e stili base (fase 5)
│   └── tests/                      Vitest (domain, services) e Playwright (percorsi)
├── ops/                            avvio, sincronizzazione, compatibilità
├── tests/compat/                   test HTTP del contratto backend (esistente)
└── docs/                           memoria, decisioni, ADR, revisioni
```

## 3. Componenti e interfacce
```mermaid
flowchart LR
  subgraph Browser
    P["Pagine Astro"] --> F["Isole: planner, result, map, onboarding, auth, cover"]
    F --> FA["Facciata services/index.ts"]
    FA --> RS["RouteSource"]
    FA --> GE["Geocoder"]
    FA --> AU["Auth"]
    FA --> FV["Favourites"]
    FA --> EX["Examples"]
    FA --> LS["LocalStore"]
    RS -.implementa.-> BRS["BridgeRouteSource"]
    GE -.implementa.-> BGE["BridgeGeocoder"]
    AU -.implementa.-> BAU["BridgeAuth"]
    LS -.implementa.-> WLS["BrowserStorage"]
    F --> MV["MapView (risultato) / PreviewMap (Pianifica)"]
    MV --> UM["useMaplibre: ciclo di vita, guasto prima di load = ripiego"]
    MV --> CL2["ClassicMap: folium del backend (ripiego)"]
  end
  subgraph Processo["Processo Python (bridge/wsgi.py)"]
    D["Smistamento per prefisso"] --> API["/api/v1 ponte"]
    D --> CL["/classic interfaccia attuale"]
    D --> ST["File statici frontend/dist"]
    API --> INV["invoke: vista originale + segnali"]
    INV --> APP["Backend del team (app/main.py)"]
    APP --> RM["RecordingMap (sottoclasse di maps.Map)"]
  end
  BRS -->|"HTTP JSON stessa origine"| API
  BGE -->|"/api/geocode"| APP
  APP --> OTP["OpenTripPlanner"]
  APP --> ORS["OpenRouteService"]
  APP --> NOM["Nominatim"]
  UM --> OFM["Tile OpenFreeMap"]
```
Ogni scatola è sostituibile a parità di interfaccia: quando il team pubblicherà un endpoint JSON
del percorso, nasce `OfficialRouteSource` che implementa `RouteSource` e si ritira solo
`BridgeRouteSource`; accesso, preferiti ed esempi restano sul ponte. Isole e facciata non cambiano.

## 4. Flussi critici (diagrammi di sequenza)

### 4.1 Calcolo del percorso, con errori
```mermaid
sequenceDiagram
  participant U as Utente
  participant PL as Planner (State)
  participant FA as Facciata
  participant BR as Ponte /api/v1/route
  participant BE as Vista dashboard (backend)
  U->>PL: Calcola il percorso
  PL->>PL: valida (dominio), salva memento del modulo
  PL->>FA: planRoute(richiesta)
  FA->>BR: POST campi del contratto (form)
  BR->>BE: esegue la vista originale (RecordingMap attiva)
  alt risultato
    BE-->>BR: result.html + contesto
    BR-->>FA: 200 {route, legs, elements, query, classicHtml, degraded}
    FA-->>PL: Route (validata)
  else sessione assente o scaduta
    BE-->>BR: 302 /login
    BR-->>FA: 401 session_expired
    FA-->>PL: errore → Accedi, poi ripristino dal memento
  else errore del backend (flash)
    BR-->>FA: 422 {code, message} classificato
  else OTP non pronto per 3 min (SystemExit)
    BR-->>FA: 503 otp_unavailable
  end
  Note over PL: dopo 15 s: messaggio + Annulla (interrompe l'attesa nel browser, non il server)
  Note over PL: dopo errore o annullamento: rilegge i preferiti (possono essere stati salvati)
```

### 4.2 Registrazione con accesso automatico
```mermaid
sequenceDiagram
  participant U as Utente
  participant FA as Facciata
  participant BR as Ponte
  participant BE as Viste signup/login
  U->>FA: signUp(dati, tipo di difficoltà se acconsentito)
  FA->>BR: POST /api/v1/signup
  BR->>BE: vista signup originale
  alt creato (302 /login)
    BR->>BE: vista login originale con le stesse credenziali
    BE-->>BR: 302 /dashboard + sessione
    BR-->>FA: 201 {user}
  else username o email già usati (flash)
    BR-->>FA: 409 {code: username_taken | email_taken}
  else backend non raggiungibile
    BR-->>FA: 503
  end
```

### 4.3 Esempio senza account
```mermaid
sequenceDiagram
  participant U as Utente
  participant FA as Facciata
  participant BR as Ponte /api/v1/examples/{id}
  participant BE as Vista debug_route (backend)
  U->>FA: openExample(id)
  FA->>BR: GET con X-OAM-Client
  BR->>BR: controllo rapido OTP (3 s)
  alt OTP non pronto
    BR-->>FA: 503 otp_unavailable
  else
    BR->>BE: vista originale (RecordingMap attiva)
    alt risultato (result.html)
      BR-->>FA: 200 Route con profilo dell'esempio (velocità in km/h dalla tabella degli esempi, non dai m/s del backend)
    else errore: 200 con login.html + flash "Errore nel rendering della mappa"
      BR-->>FA: 502 example_failed (esito dal template, non dal codice HTTP)
    end
  end
```

### 4.4 Uscita
`POST /api/v1/logout` → vista `logout` originale → sessione svuotata → 204; flash rimossi.

## 5. Dominio: tipi di dato astratti con invarianti
Lo schema zod di ogni tipo è il suo **invariante di rappresentazione**; le funzioni dell'adattatore
che trasformano il JSON del ponte sono la **funzione di astrazione**. Uno stato illegale non deve
poter esistere nel frontend.

| Tipo | Rappresentazione | Invariante |
|---|---|---|
| `SpeedKmh` | numero | 0,5 ≤ v ≤ 10, multiplo di 0,5 (il backend accetta 0-10, lo 0 non è calcolabile) |
| `TravelProfile` | `{wheelchair, publicTransport, speed}` | `publicTransport` = negazione di `on_foot` del backend |
| `Place` | `{label, lat, lon, source: search \| favourite}` | lat ∈ [-90, 90], lon ∈ [-180, 180]; `inServiceArea` calcolato dal confine (sotto) |
| `RouteDraft` → `RouteRequest` | bozza del modulo (`routeDraftSchema`); richiesta con **marchio di tipo** prodotta solo da `makeRouteRequest` (tabella di regole) | luoghi validi; from ≠ to; entrambi nell'area; velocità `SpeedKmh`; etichette non vuote, non già tra i preferiti e diverse tra loro. `planRoute` accetta solo `RouteRequest` |
| `Leg` | unione `WalkLeg \| TransitLeg` | orari locali "HH:MM"; durata in secondi ≥ 0; `TransitLeg` ha linea e modo |
| `MapElement` | `{id, kind: obstacle \| facilitator \| service, name, description, lat, lon, legIndex}` (+ liste per bisogno del backend) | `kind` derivato dal ruolo nel backend (barriera/facilitatore/infrastruttura); la categoria per il segnale è il `name` (registro dei segnali) |
| `StationStop` | `{name, lat, lon, role: board \| alight, status: "unavailable"}` | lo stato per stazione oggi non è osservabile dal ponte (bug n. 6 e calcolo interno): solo `unavailable` finché il backend non cambia |
| `Route` | `{legs, elements, geometry?, query, degraded, classicHtml}` | `classicHtml` sempre presente (ripiego anche senza WebGL); se `degraded = false` allora `geometry` copre ogni tappa e gli invarianti di registrazione (ADR-002 regola 4) valgono |
| `BackendError` | `{code, retryable}` | `code` ∈ elenco chiuso (`docs/ux.md` §8) + `unknown`; il testo del backend non arriva mai al browser (ADR-002 regola 3) |
| `ExampleRoute` | `{id: 1..6, name, profile}` | nome da partenza/arrivo/parametri, mai dall'esito |

Confine dell'area di servizio ("fuori area", M2): **estensione dei dati del backend** (riquadro
del file OSM `MyMilan.osm.pbf` intersecato con le fermate GTFS), calcolata una volta da uno script
di `ops/` e salvata in `frontend/src/content/service-area.json`; rigenerata se i dati cambiano.

## 6. Contratti dei servizi (prima delle implementazioni)
```ts
/** Calcola un percorso con il backend reale.
 *  Pre: req rispetta l'invariante di RouteRequest; sessione attiva.
 *  Post: Route valida (schema) oppure BackendError con code noto.
 *  Effetti: il backend può salvare i preferiti richiesti ANCHE se il calcolo fallisce. */
interface RouteSource { plan(req: RouteRequest, signal?: AbortSignal): Promise<Result<Route, BackendError>>; }

/** Esempio senza account. Pre: id ∈ 1..6. Post: Route con profile dell'esempio (km/h corretti). */
interface Examples { open(id: ExampleId, signal?: AbortSignal): Promise<Result<Route, BackendError>>; }

/** Ricerca su richiesta esplicita (policy Nominatim). Pre: testo ≥ 3 caratteri.
 *  Post: ≤ 5 Place oppure errore. I ritentativi sono della facciata, non dell'adattatore. */
interface Geocoder { search(text: string, signal?: AbortSignal): Promise<Result<Place[], BackendError>>; }

interface Auth {
  signUp(d: SignUpData): Promise<Result<User, BackendError>>;   // effetto: sessione attiva (accesso automatico)
  signIn(c: Credentials): Promise<Result<User, BackendError>>;
  signOut(): Promise<Result<void, BackendError>>;
  current(): Promise<Result<User | null, BackendError>>;
}
/** Preferiti: lettura dal backend; creazione SOLO durante plan() (vincolo del backend). */
interface Favourites { list(): Promise<Result<Favourite[], BackendError>>; }

/** Archivio del dispositivo: preferenze, profili (≤ 3), ultime ricerche (≤ 5), memento del modulo. */
interface LocalStore<T> { get(): T | null; set(v: T): void; clear(): void; }
```
Ogni adattatore che implementa una porta deve rispettare lo stesso contratto (principio di
sostituzione): i test della porta girano su ogni implementazione.

## 7. Flusso dei dati
contenuti (`src/content/*.json`, schemi zod, errore in build se invalidi) → pagine Astro →
isole → facciata → adattatori → ponte `/api/v1` → viste originali del backend → JSON →
funzione di astrazione (schema zod) → tipi di dominio → componenti.
Copertina: `content/cover/chapters.json` → `ScrollDirector` → capitoli (`WebGLChapter` o
`StaticChapter`).

## 8. Pattern adottati
| Pattern | Problema che risolve qui | Dove | Come si estende |
|---|---|---|---|
| **Adapter** | Il backend parla HTML/form e nomi suoi (`on_foot`, `from_lat`); il frontend parla dominio | `services/adapters/bridge/` (un file per porta: `routes.ts`, `geocoder.ts`, `account.ts`), `bridge/serialize.py` | Nuova fonte (endpoint ufficiale) = nuovo adattatore della sola porta `RouteSource`; la facciata dipende da `ServicePorts` (`ports.ts`), non dal ponte |
| **Facade** | Le isole non devono conoscere porte, memento, rilettura preferiti, ritentativi | `services/index.ts` | Nuova operazione = nuova funzione della facciata |
| **Strategy** | Fonte del percorso (ponte oggi, endpoint ufficiale domani); vista della mappa (viva MapLibre o folium del backend); capitolo 3D o statico | `ports.ts`; `features/map/MapView.tsx` (`LiveMap` \| `ClassicMap`, scelta per percorso); `features/cover/` | Nuova strategia = nuovo componente con le stesse props; la vista 3D (incremento 7) sarà la terza |
| **Decorator (sottoclasse che registra)** | Ottenere i dati della mappa senza modificare `maps.Map`; ogni override registra in `try/except` e chiama sempre `super()` | `bridge/recording.py` | Nuovo metodo registrato = override nella sottoclasse |
| **Chain of Responsibility** | Classificare testi d'errore del backend che cambiano nel tempo | `bridge/errors.py` | Nuovo errore = nuova regola in coda, `unknown` in fondo |
| **Factory Method (registro)** | Disegnare ogni tipo di elemento con forma, icona ed etichetta coerenti in 2D, 3D e elenco | `features/map/markers/registry.ts` | Nuovo tipo (es. segnalazione comunitaria) = nuova voce |
| **State** | (1) Richiesta lunga: idle → loading (visibile dopo 400 ms, lenta dopo 15 s) → ok \| error (cancelled, session_expired… dall'elenco chiuso); "vince l'ultima". (2) Modulo di Pianifica come riduttore puro | `features/remote/useRemote.ts` (Esempi e Pianifica), `features/planner/state.ts` | Nuovo stato = nuova variante dell'unione `RemoteState` / nuova azione del riduttore; i test coprono ogni transizione |
| **Observer** | Più parti reagiscono agli stessi cambiamenti (stato del calcolo, "Riduci effetti") | store leggero in `features/*/store.ts` | Nuovo ascoltatore senza toccare chi emette |
| **Mediator** | Scena: capitoli, omino, camera e testi coordinati senza conoscersi | `features/cover/ScrollDirector.ts` | Nuovo capitolo = nuova voce in `chapters.json` + classe |
| **Memento** | Ripristinare il modulo dopo errore, annullamento, sessione scaduta (M4) | facciata `planRoute` → `browserStore("oam.memento.v1", routeDraftSchema)` su `sessionStorage` (`services/client.ts`); dato corrotto = assente | Nuovo campo del modulo = campo nello schema `routeDraftSchema` |
| **Composite** | Pagine composte da sezioni e componenti | struttura naturale di Astro/React | Nuova sezione = nuovo componente |
Algoritmo di disposizione dei segnali (non è un pattern): `features/map/layout.ts`, goloso per
priorità; uguali vicini si fondono con il conteggio, diversi si spostano nella prima posizione
libera attorno al punto reale (che resta marcato). Funzione pura con test.

Non usati di proposito: Singleton (si crea un'istanza nel punto d'ingresso e si passa), Abstract
Factory e Bridge (un solo tema; il tema chiaro/scuro passa dai token).

## 9. Dipendenze (con motivo)
| Dipendenza | Perché |
|---|---|
| astro, react, react-dom, typescript | ADR-001 |
| waitress (Python, solo `bridge/requirements.txt`) | server WSGI di pubblicazione, ADR-003 |
| zod | schemi = invarianti dei tipi e dei contenuti |
| maplibre-gl | ADR-004 |
| three, gsap | ADR-005 |
| vitest, @playwright/test, @axe-core/playwright, lighthouse | ADR-006 |
| remotion (solo per produrre asset, fuori dal sito pubblicato) | ADR-005, fase 6 |
| Python: libreria standard + dipendenze già in `app/requirements.txt` (+ waitress solo per pubblicare) | il ponte non aggiunge dipendenze al backend |
Versioni: si creano con i comandi ufficiali aggiornati e si bloccano nel lockfile; versioni
correnti al 2026-11-30 in ADR-001.

## 10. Test di estendibilità (sulla carta)
| Modifica tipica | File toccati | Esito |
|---|---|---|
| Cambiare un testo dell'interfaccia | 1 file in `content/` | ok |
| Il team aggiunge un endpoint JSON ufficiale del percorso | 1 adattatore nuovo + 1 riga di configurazione; si ritira solo la parte percorso del ponte | ok |
| Il team rinomina un campo del form (es. `speed`) | 1 adattatore (`bridge` invariato perché esegue la vista); il contratto lo segnala | ok |
| Il team aggiunge un tipo di elemento (es. segnalazioni comunitarie, W1) | registrazione nel ponte (1 override) + 1 voce nel registro dei marker + testi | ok |
| Nuova pagina (es. "Le mie segnalazioni") | 1 pagina + eventuale isola + voce di navigazione | ok |
| Cambiare il colore principale | 1 file di token (fase 5) | ok |
| Aggiungere l'inglese | file di contenuto tradotti + configurazione, nessun componente | ok |
| Sostituire OpenFreeMap con altro fornitore di tile | 1 costante di configurazione dello stile | ok |
| Il team cambia `router` da `maps.Map()` a `from maps import Map` | il ponte rileva registrazione vuota → `degraded` → ripiego folium; correzione in `bridge/recording.py` | ok, con ripiego |

## 11. Calendario e ordine degli incrementi
Scadenza: gennaio 2027 (giorno esatto da comunicare; il piano chiude entro il 10 gennaio per avere
margine). Una persona con Claude.
| Periodo | Lavoro |
|---|---|
| 1-8 dic | Fase 5 design (concept, direzione, design system) |
| 9-11 dic | Fase 6 asset essenziali (logo, icone, immagini statiche della copertina) |
| 12 dic - 3 gen | Fase 7 incrementi qui sotto |
| 4-8 gen | Fase 8 verifica + test di usabilità con ≥ 5 persone |
| 9-10 gen | Fase 9 pubblicazione e fumo |

**Linea di taglio** (approvata dalla persona il 2026-11-30; si taglia in quest'ordine se il calendario slitta): S1 vista 3D del percorso →
S5 profili → S6 stampa → Could → video Remotion (la copertina usa solo la scena in codice).
**Versione minima di M13**: i 4 capitoli statici completi più la scena 3D essenziale (città,
percorso, omino), senza effetti aggiuntivi.

## 11-bis. Ordine degli incrementi (fase 7)
Prima il rischio, poi la vista:
1. **Ponte** + test contro il backend reale + `health` (rischio maggiore, sblocca tutto).
   Condizioni di chiusura (oggi coerenti ma non ancora dimostrate): due calcoli concorrenti
   ricevono ciascuno i propri dati; registrazione + accesso automatico nella stessa richiesta del
   ponte; `/classic` montato con prefisso condivide la sessione; un POST form senza
   `X-OAM-Client` è rifiutato e uno con l'intestazione raggiunge la vista; invarianti di
   registrazione verificati sui 6 esempi; test eseguiti anche con Python 3.10.
2. **Scheletro frontend**: dominio, porte, adattatori, facciata con test Vitest.
3. **Risultato** via **Esempi** (nessun login): mappa 2D, tappe, elementi → T1 misurabile.
4. **Pianifica + calcolo** con tutti gli stati (M2, M3, M4, M11, M14, M15).
5. **Accesso, registrazione, Benvenuto** (M9, M10).
6. **Home dell'app**: preferiti, ultime ricerche, profili (S3, S5).
7. **Vista 3D** del risultato (S1, S2).
In parallelo dal punto 2, dopo la fase 5: **copertina** (M13), che non dipende dal ponte.
Ogni incremento chiude con: test verdi, axe, foto a 390 e 1440, `ops/compat-check.sh`.

## 12. Rischi principali
| Rischio | Mitigazione |
|---|---|
| Il ponte dipende da dettagli interni del backend | contratto statico + test del ponte + modalità `degraded` (ADR-002) |
| Il backend online richiede ~6 GB di RAM (OTP) e nessun piano gratuito comune lo regge | decisione in fase 9; demo locale come ripiego dichiarato |
| Bug del backend sullo stato delle stazioni | segnalato (`richieste-al-backend.md` n. 6); interfaccia onesta |
| Python 3.10 nel Docker del team, 3.13 in sviluppo | ponte compatibile 3.10, test con `uv python install 3.10` |
| Segreto di sessione predefinito del backend (`dev-secret-key-change-me`) | `bridge/wsgi.py` non parte fuori dallo sviluppo senza `FLASK_SECRET_KEY` |
| CSRF sui POST del ponte (cookie senza `SameSite`) | corpo form-encoded + intestazione obbligatoria `X-OAM-Client` + controllo `Origin` (ADR-002 regola 6) |
| Calcoli concorrenti che si scambiano dati | ricevitore unico dei segnali + `ContextVar`, test di concorrenza (ADR-002 regola 1) |
| Tempi (gennaio 2027) | incrementi verticali in ordine di rischio; Could e alcune Should sacrificabili |
