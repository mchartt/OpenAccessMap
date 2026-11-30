# ADR-003: Un solo indirizzo (stessa origine) per frontend, ponte e backend; interfaccia attuale su /classic

- **Stato**: proposta
- **Data**: 2026-11-30
- **Chi decide**: la persona, su proposta di Claude

## Contesto
- L'autenticazione del backend è un **cookie di sessione Flask** senza `SameSite` configurato.
  Un frontend su un dominio diverso (es. hosting statico gratuito) e un backend su un altro non si
  scambierebbero il cookie in modo affidabile (browser moderni, cookie di terze parti).
- Il backend occupa già `/`, `/login`, `/signup`, `/logout`, `/dashboard`, `/debug-route`,
  `/api/geocode`, `/static`. Le pagine nuove vogliono indirizzi leggibili senza collisioni.
- Serve conservare l'interfaccia attuale: confronto SUS con l'app attuale (O2), ripiego.
- Il team esegue il backend con `python3 app/main.py` (Flask di sviluppo) in Docker, porta 5000.

## Decisione
Un **unico processo e un'unica origine**: un punto d'ingresso nuovo `bridge/wsgi.py` (nessun file
del team modificato) che smista le richieste per prefisso:
| Prefisso | Va a |
|---|---|
| `/api/v1/` | ponte (ADR-002), registrato come Blueprint sull'app del backend |
| `/api/geocode` | backend, invariato |
| `/classic/` | interfaccia attuale del backend, intera, montata sotto `/classic` (stessa sessione) |
| tutto il resto | file statici della build Astro (`frontend/dist`), con pagina 404 dedicata |

**Forma di pubblicazione scelta (per i requisiti di disponibilità)**: il frontend statico su un
hosting gratuito che **riscrive** `/api/*` e `/classic/*` verso il processo del backend+ponte.
L'utente vede una sola origine (il cookie resta di prima parte) e la copertina resta servita anche
con il backend spento. `bridge/wsgi.py` sa servire anche i file statici: si usa in sviluppo, in
locale e come ripiego se la riscrittura non è disponibile.

In sviluppo: `ops/dev-up.sh` avvia il ponte al posto di `app/main.py`; Astro in modalità sviluppo
usa un proxy verso il ponte per `/api`. Processo backend+ponte in pubblicazione: un `Dockerfile` e
un compose **nuovi e nostri** che riusano l'immagine del team cambiando solo il comando.

**Server WSGI**: `waitress` (Python puro, multi-thread, nessuna compilazione), in un file
`bridge/requirements.txt` nostro, non in quello del team. Il server di sviluppo Flask resta solo
per lo sviluppo. **Segreto obbligatorio**: fuori dallo sviluppo `bridge/wsgi.py` rifiuta di
partire se `FLASK_SECRET_KEY` non è impostato (il valore predefinito del backend
`dev-secret-key-change-me` renderebbe le sessioni falsificabili).

## Alternative considerate
| Alternativa | Pro | Contro | Perché no |
|---|---|---|---|
| Frontend su hosting statico, backend su altro dominio | Hosting frontend gratuito e semplice | Cookie di sessione tra origini diverse: login rotto o serve configurare `SameSite=None; Secure` nel backend (modifica vietata) e CORS | Rompe l'autenticazione |
| Sostituire le rotte del backend con le nuove pagine sugli stessi indirizzi | Indirizzi "storici" | Si ridefiniscono rotte del team: collisioni e conflitti a ogni sincronizzazione | Fragile |
| Pagine nuove sotto un prefisso (`/app/...`) lasciando il backend su `/` | Nessun dispatcher | La copertina non sarebbe su `/`; due interfacce in concorrenza sullo stesso dominio | Esperienza confusa |

## Conseguenze
- **Positive**: login che funziona senza toccare il backend; un solo servizio da pubblicare;
  interfaccia attuale disponibile su `/classic/` per il confronto dei test di usabilità.
- **Negative**: il frontend non può stare da solo su un hosting statico gratuito *con* il calcolo
  funzionante: dove gira il backend gira anche il frontend (o un proxy).
- **Modi di guasto**: backend non raggiungibile → con la forma scelta (statico + riscrittura) la
  copertina e le pagine statiche restano disponibili, ricerca, calcolo ed esempi mostrano il
  messaggio di servizio non disponibile. Calcoli bloccati: il controllo rapido di OTP (ADR-002)
  libera subito i thread di `waitress`.
- **Costi operativi**: 0 € in locale; in produzione da decidere in fase 9 (il backend pesa ~6 GB di RAM per OTP).

## Compromesso accettato
Hosting un po' più vincolato in cambio di autenticazione corretta senza modificare il backend.

## Come verificarla
Test end-to-end: registrazione, accesso, calcolo e uscita attraverso `bridge/wsgi.py`; `/classic/`
funzionante con la stessa sessione; nessuna richiesta del frontend verso un'altra origine.
