# Sincronizzazione con upstream e manutenzione evolutiva del frontend

Obiettivo: il frontend segue il backend per tutta la vita del progetto, senza perdere lavoro,
senza merge automatici incontrollati e senza aggirare le incompatibilità.

## Modello dei branch
```
upstream/main ──ff──> main (fork, specchio) ──merge --no-ff──> feature/frontend-redesign
```
- `main` non riceve mai commit propri: se `--ff-only` fallisce, fermarsi e indagare.
- Il frontend integra upstream con **merge** (storia conservata, conflitti visibili, rollback
  semplice con i tag `backup/pre-sync-*`). Mai rebase del branch frontend.
- Push solo su `origin` (fork). Mai su `upstream`, mai PR verso upstream.

## Principi di disaccoppiamento (per ridurre i conflitti nel tempo)
1. Il codice del frontend vive in **cartelle proprie** (da decidere in fase Architettura, es.
   `frontend/`), non dentro i file Python del backend.
2. Il frontend parla col backend **solo attraverso il contratto** documentato in
   `docs/contract/backend-contract.json` (rotte, campi, forme dei dati), tramite un unico strato
   di accesso (adapter), così un cambiamento del backend si assorbe in un punto solo.
3. I template Jinja e `static/style.css` del backend sono del team: se il nuovo frontend li
   sostituisce, li sostituisce con file nuovi o un meccanismo di override, non riscrivendoli.
   Ogni modifica inevitabile a un file condiviso va elencata in `docs/decisioni.md`.
4. Le nuove esigenze verso il backend si scrivono in `richieste-al-backend.md`.

## Procedura a ogni sessione (o quando `[OAM]` segnala novità)
1. **Leggere** il rapporto: `ops/upstream-sync.sh check` (scrive `$OAM_RUNTIME/sync/ultimo-check.md`):
   nuovi commit, file per area, **diff del contratto**, anteprima conflitti di merge.
2. **Analizzare** ogni commit nuovo: `git show <sha>`; per ciascuno annotare in
   `docs/memoria/registro-upstream.md`: cosa cambia, area, impatto sul frontend (nessuno /
   adattamento / nuova funzionalità da integrare / rottura).
   Attenzione alle dipendenze implicite elencate in `backend.md` (CDN folium, nomi campi form,
   file di stazioni, formati orari, template condivisi).
3. **Integrare**: `ops/upstream-sync.sh integrate` (working tree pulito; ff di main; tag di backup;
   merge nel branch frontend; si ferma ai conflitti). Risolvere i conflitti **preservando il
   frontend** e accogliendo la logica nuova del backend.
4. **Verificare**: `ops/compat-check.sh` (contratto + stack reale + test HTTP + percorso UI).
   Se un test fallisce: adattare il frontend (adapter, componenti, test), mai il backend.
5. **Aggiornare il contratto** se il cambiamento è stato assorbito:
   `python3 ops/contract_snapshot.py --write docs/contract/backend-contract.json` (lo fa già
   `integrate` se il merge riesce).
6. **Nuove funzionalità del team**: valutarne l'integrazione nella UI coerentemente con la
   direzione approvata (`docs/design.md`, `DESIGN.md` quando esisteranno); proporle alla persona
   prima di costruirle se toccano la mappa del sito o i percorsi utente.
7. **Memoria**: aggiornare `backend.md`, `progetto.md`, `docs/stato.md` (registro sessioni),
   commit e push del branch frontend su `origin`.

## Annullare un'integrazione
- Durante conflitti: `git merge --abort`.
- Dopo il merge: `git reset --hard backup/pre-sync-AAAAMMGG-HHMM` (solo se non ancora pushato;
  altrimenti `git revert -m 1 <merge>`).

## Automazioni presenti (volutamente leggere)
| Cosa | Dove | Quando |
|---|---|---|
| Fetch + confronto upstream in sola lettura | `.claude/settings.json` → `ops/session-start.sh` | avvio/ripresa di ogni sessione Claude Code |
| Estrazione contratto statico (AST + template) | `ops/contract_snapshot.py` | in `check`, `integrate`, `compat-check` |
| Test HTTP sul backend reale | `tests/compat/backend_contract_test.py` | in `compat-check` |
| Percorso UI Playwright | `tests/compat/ui_journey.cjs` (da scrivere con il nuovo frontend) | in `compat-check` |
Nessuna CI remota e nessun merge automatico: l'integrazione resta una scelta esplicita.
