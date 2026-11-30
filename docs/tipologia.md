# Tipologia: OpenAccessMap (redesign del frontend)

- **Tipologia principale**: **web app di servizio** (l'utente completa un compito: pianificare un
  percorso), con **copertina cinematografica** per presentare il prodotto.
- **Stile di movimento**: cinematografico a strati (pieno nella copertina, funzionale nell'app,
  statico con movimento ridotto). Vedi `docs/brief.md`.
- **Profili seguiti**: nessuno calza da solo. `sito-cinematografico.md` per la copertina (in
  versione "Corsia A", solo codice: budget 0 €); per l'app nessun profilo del plugin, si segue
  `docs/obiettivi.md`. Se il caso si ripete: proporre un profilo "web app di servizio".
- **Ricetta di partenza**: nessuna (libreria `libreria-siti` non presente o non accessibile).

## Mappa del sito
Nomi logici delle pagine; gli indirizzi (URL) reali si decidono in fase 4, perché oggi il backend
impone `/login`, `/signup`, `/dashboard`, `/debug-route`.

```
OpenAccessMap
├── Copertina (landing) ......................... pubblico, Esperienza → Persuadere
│   ├── 1. Scena 3D a scorrimento, 4 capitoli con l'omino (M13)
│   │      il problema → scegli dove vai e come ti muovi → gli ostacoli, prima di partire → arrivo
│   ├── 2. Azioni: "Calcola un percorso" · "Guarda un esempio reale" (M1)
│   ├── 3. Tre promesse (ostacoli aggirati dove possibile e mostrati, mezzi e fermate non accessibili evitati, tua velocità)
│   ├── 4. Da dove vengono i dati (OSM, ATM, OpenTripPlanner, OpenRouteService): credibilità
│   ├── 5. Esempi reali in evidenza (accesso diretto ai 6 percorsi) (M8)
│   ├── 6. Il progetto in breve (Politecnico, team, open source) → pagina Il progetto
│   └── piè di pagina: accessibilità, privacy, crediti e licenze dati, codice su GitHub
├── Esempi reali (6 percorsi del backend, senza account) .... pubblico, Persuadere/Operare (M8)
│   └── → Risultato del percorso
├── Accedi ....................................... pubblico, Operare (M9)
├── Registrati (+ tipo di difficoltà) ............ pubblico, Operare (M9, M10)
│   └── Benvenuto: percorso guidato ≤ 4 passi, saltabile (M10)
├── Home dell'app (dopo l'accesso) ............... privato, Operare
│   ├── Pianifica: origine, destinazione, preferiti, parametri, anteprima mappa (M2, M3, M11, M14)
│   ├── Preferiti (M11) · Ultime ricerche (S3) · Profili di parametri (S5)
│   └── → Calcolo (attesa, M4) → Risultato
├── Risultato del percorso ....................... privato o demo, Operare
│   ├── Mappa 2D (M5, M16) ⇄ Vista 3D (S1)
│   ├── Tappe (M6) con mappa che segue (S2)
│   ├── Ostacoli, facilitatori, stazioni (M7)
│   ├── Riepilogo parametri + "Modifica ricerca" (M15) · Stampa (S6)
├── Il progetto (metodo, dati, team, limiti) ..... pubblico, Leggere
├── Accessibilità (dichiarazione + "riduci effetti") pubblico, Leggere/Operare (M12)
├── Privacy e crediti ............................ pubblico, Leggere
└── Stati di sistema: pagina non trovata · servizio non disponibile (backend spento) · sessione scaduta
```

### Navigazione
- **Pubblica** (5 voci): Il progetto · Esempi · Accessibilità · Accedi · pulsante "Calcola un percorso".
- **App** (5 voci): Pianifica · Esempi · Accessibilità (con "riduci effetti") · account · Esci.
- Collegamento "Salta al contenuto" su ogni pagina; interruttore "riduci effetti" sempre raggiungibile.

### Copertura delle storie Must
| Storia | Dove |
|---|---|
| M1, M13 | Copertina §1-2 |
| M2, M3, M11, M14 | Home → Pianifica |
| M4 | Calcolo (stato tra Pianifica e Risultato) |
| M5, M6, M7, M15, M16 | Risultato |
| M8 | Copertina §5, Esempi |
| M9, M10 | Accedi, Registrati, Benvenuto |
| M12 | Tutte le pagine; Accessibilità |

## Funzioni (con priorità)
| Funzione | Priorità | Soluzione prevista | Servizio esterno |
|---|---|---|---|
| Scena 3D a scorrimento con omino e versione statica | Must | WebGL in puro codice, video/immagini di ripiego prodotti con Remotion o render registrati | — |
| Ricerca indirizzi | Must | `/api/geocode` del backend, **su richiesta esplicita** (Invio o "Cerca"), non mentre si scrive | Nominatim (via backend) |
| Calcolo del percorso | Must | contratto `POST /dashboard` tramite strato di adattamento | OTP, ORS (via backend) |
| Mappa 2D del risultato | Must | dati tramite adattatore; ripiego: mappa folium del backend | tile OSM, Esri satellite |
| Elenco tappe, ostacoli, stazioni | Must | dati del risultato (resultData + adattatore) | — |
| Account (registrazione, accesso, uscita) | Must | rotte del backend, sessione cookie | — |
| Percorso guidato e preferenze nel dispositivo | Must | archivio locale del browser | — |
| Preferiti | Must | backend (creazione durante il calcolo, lettura) | — |
| Riduci effetti, accessibilità | Must | impostazione locale + `prefers-reduced-motion` | — |
| Esempi senza account | Must | `/debug-route` del backend | — |
| Vista 3D del percorso | Should | WebGL + tile vettoriali con altezze edifici (da verificare in fase 4) | tile vettoriali gratuite (es. OpenFreeMap) |
| Ultime ricerche, profili di parametri | Should | archivio locale del browser | — |
| Stampa | Should | foglio di stile per la stampa | — |
| Tema chiaro/scuro | Could | token del design system | — |
| Statistiche | Could | Umami, senza cookie | Umami Cloud gratuito |
| Segnalazione ostacoli, modifica preferiti, alternative, GPS, preferenze nell'account | Won't | dipendono dal backend o fuori scopo | — |

## Obblighi e buone pratiche
Non è consulenza legale; da riverificare prima della pubblicazione (fase 9).
- **Attribuzione OpenStreetMap** (licenza ODbL): "© OpenStreetMap contributors" visibile su ogni
  mappa e nei crediti. Anche le immagini satellitari Esri richiedono l'attribuzione.
- **Policy d'uso di Nominatim**: niente ricerca automatica mentre si scrive, al massimo circa una
  richiesta al secondo, attribuzione. Il frontend cerca solo su richiesta esplicita.
- **Policy dei tile OSM**: uso moderato, niente download massivo; per la vista 3D preferire un
  fornitore di tile vettoriali gratuito che lo consente.
- **Accessibilità**: obiettivo WCAG 2.2 AA (`docs/obiettivi.md`); pubblicare una **dichiarazione
  di accessibilità** onesta, con limiti noti e un contatto. L'European Accessibility Act riguarda
  servizi commerciali: probabilmente non si applica a un progetto universitario, ma lo seguiamo
  comunque.
- **Privacy (GDPR)**: l'account raccoglie username, email, password e, facoltativo, il tipo di
  difficoltà (dato relativo alla salute: categoria particolare). Serve un'informativa chiara,
  il campo resta facoltativo e spiegato. Cookie solo tecnici (sessione): nessun banner, se non si
  aggiungono statistiche con cookie.
- **Crediti**: progetto del team (Politecnico), OpenTripPlanner, OpenRouteService/HeiGIT, ATM
  (dati GTFS e stato ascensori tramite scraper), icone e font con le loro licenze.

## Registro della chiarezza
| Voce | Stato | Valore | Fonte |
|---|---|---|---|
| Tipologia | chiaro (approvato 2026-11-30) | Web app di servizio + copertina cinematografica | proposta |
| Mappa del sito | chiaro (approvato 2026-11-30) | come sopra | proposta |
| Pagina "Il progetto" separata | chiaro (approvato 2026-11-30) | utile alla docente e al pubblico curioso | proposta |
| Ricerca indirizzi su richiesta (non mentre si scrive) | chiaro (approvato 2026-11-30) | modifica di M2 per la policy Nominatim | policy d'uso Nominatim |
