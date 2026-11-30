# Registro delle decisioni

Ogni decisione importante, anche quelle delegate ("decidi tu"). Le più recenti in alto.

| Data | Fase | Decisione | Alternative scartate | Motivo | Chi ha deciso |
|---|---|---|---|---|---|
| 2026-11-30 | 0 | File condivisi toccati dal fork: solo `CLAUDE.md`, `.claude/settings.json`, `docs/`, `ops/`, `tests/compat/` (tutti nuovi, nessun file del backend modificato) | Modificare `.gitignore` o template | Zero superficie di conflitto con upstream | Claude (delegata dal mandato di setup) |
| 2026-11-30 | 0 | Integrazione upstream con merge `--no-ff` + tag di backup; `main` solo fast-forward | Rebase del branch frontend; merge automatici | Conserva la storia, conflitti visibili, rollback semplice; nessun merge incontrollato | Claude (delegata) |
| 2026-11-30 | 0 | Compatibilità verificata con contratto statico (AST) + test HTTP sul backend reale | Mock del backend; CI remota | Niente dati fittizi; niente infrastruttura superflua | Claude (delegata) |
| 2026-11-30 | 0 | Stack di sviluppo senza Docker (`ops/dev-up.sh`), stessa versione OTP del compose | Docker Compose ufficiale | Il compose usa percorsi assoluti dell'host e il socket Docker | Claude (delegata) |
| 2026-11-30 | 0 | Ambiente cloud personale `openaccessmap` con host espliciti e segreto ORS | Usare l'ambiente Default | Il Default vale per tutti i repository | Claude, approvato dalla persona nel prompt di creazione |
| 2026-11-30 | 0 | Revolut non analizzato | Aggirare la verifica anti-bot | Non si aggirano protezioni di siti terzi | Claude |
