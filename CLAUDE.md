# OpenAccessMap: istruzioni permanenti per le sessioni di sviluppo frontend

Questo file vive SOLO nel fork `mchartt/OpenAccessMap`, branch `feature/frontend-redesign`.
Il backend è sviluppato in parallelo dal team nella repository ufficiale
`Alberto-Pini-Polimi/OpenAccessMap` (remote `upstream`).

## Regole non negoziabili
1. **Non modificare il backend** (`app/*.py`, `app/DB/`, `data/`, Docker, script di esecuzione).
   Il frontend si adatta al backend, mai il contrario. Se serve qualcosa che il backend non espone,
   documentarlo in `docs/memoria/richieste-al-backend.md` come proposta per il team.
2. **Nessun push, PR o pubblicazione verso `upstream`.** I push vanno solo sul fork (`origin`).
3. **`main` = specchio di `upstream/main`**, aggiornato solo in fast-forward. Il lavoro sta in
   `feature/frontend-redesign`. Mai rebase del branch frontend su upstream: si integra con merge.
4. **Mai dati fittizi, mai versioni obsolete del backend, mai rimozione di funzionalità** per
   aggirare un'incompatibilità. Si adatta il frontend.
5. Distinguere sempre **fatti verificati** da **assunzioni** nella memoria (`docs/memoria/`).
6. **Ingegnerizzazione ed estendibilità**: dove risolvono un problema reale, usare i design pattern
   del catalogo Refactoring.Guru (https://refactoring.guru/design-patterns/catalog), seguendo
   `shared/pattern-progettazione.md` del plugin cinematic-web-builder. Candidati naturali qui:
   **Adapter** (contratto backend → modello del frontend; folium → dati), **Facade** (un solo punto
   di accesso ai servizi), **Strategy** (fonte dati del percorso: adattatore oggi, endpoint JSON
   domani; renderer 2D/3D), **Observer** (stato della ricerca), **Factory Method** (marker/layer per
   tipo di elemento), **Composite** (sezioni e componenti). Ogni pattern adottato va scritto in
   `docs/architettura.md` con problema, posizione nel codice ed estensione; mai pattern senza problema.
7. Segreti mai nel repo: `ORS_API_KEY` sta in `.env` (gitignored) o nei segreti dell'ambiente cloud.

## All'inizio di OGNI sessione
L'hook `SessionStart` (`.claude/settings.json` → `ops/session-start.sh`) fa fetch e confronto
con upstream in sola lettura e stampa una riga `[OAM]`. Poi:
1. Leggere `docs/stato.md` (fase e prossima azione) e `docs/memoria/README.md`.
2. Se `[OAM]` segnala nuovi commit o contratto cambiato: seguire **`docs/memoria/procedura-sync.md`**.
3. Avviare lo stack solo se serve: `ops/dev-up.sh` (background, idempotente), fermarlo con `ops/dev-down.sh`.

## Comandi
| Scopo | Comando |
|---|---|
| Controllo upstream (sola lettura) | `ops/upstream-sync.sh check` |
| Integrazione upstream guidata | `ops/upstream-sync.sh integrate` |
| Avvio stack locale (OTP + Flask) | `ops/dev-up.sh` |
| Verifica compatibilità completa | `ops/compat-check.sh` |
| Snapshot contratto backend | `python3 ops/contract_snapshot.py --write docs/contract/backend-contract.json` |

## Dove sta la memoria
- `docs/stato.md` — fase corrente del percorso cinematic-web-builder, prossima azione.
- `docs/memoria/` — conoscenza verificata del progetto (dominio, backend, contratto, procedure).
- `docs/contract/backend-contract.json` — contratto backend di riferimento (generato, non a mano).
- `docs/context/` — screenshot dell'app attuale e riferimenti di design.
- `docs/decisioni.md` — registro decisioni.

## Fine di ogni sessione
Aggiornare `docs/stato.md` (registro sessioni, prossima azione) e la memoria toccata; commit e push
del branch `feature/frontend-redesign` su `origin`.
