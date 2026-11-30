# Stato del progetto: OpenAccessMap (redesign frontend)

- **Modalità**: professionale (`sito-professionale`: ADR, requisiti misurabili, test prima del codice, revisori a ogni cancello)
- **Dove si lavora**: spazio di lavoro cloud Claude, ambiente `openaccessmap`
- **Repository GitHub**: fork https://github.com/mchartt/OpenAccessMap, branch `feature/frontend-redesign`
- **Upstream**: https://github.com/Alberto-Pini-Polimi/OpenAccessMap (sola lettura)
- **Partito da una ricetta?**: no
- **Vincolo permanente**: backend non modificabile; compatibilità continua con upstream (vedi `CLAUDE.md`)

## Mappa delle fasi
- [x] 0. Setup strumenti e ambiente (fork, remote, branch, stack locale, tooling sync/compatibilità)
- [x] 1. Idea chiarita (`intervista-idea`): brief del redesign
- [x] 2. Obiettivi (`obiettivi-sito`)
- [x] 3. Tipologia e UX (`tipologia-sito`, `esperto-ux`): mappa pagine, onboarding, percorsi
- [x] 4. Architettura e tecnologia (`architettura-sito`): dove vive il frontend, adapter, 3D
- [x] 5. Design (`design-sito`)
- [x] 6. Asset (`crea-asset`)
- [ ] 7. Costruzione (`costruisci-sito` / `sito-film`)
- [ ] 8. Verifica (`verifica-sito`)
- [ ] 9. Messa online (`deploy-sito`): da chiarire se previsto
- [ ] 10. Ricetta e manuale (`libreria-ricette`)

## Fase corrente
Fase 6 chiusa: asset pronti (`docs/asset.md`, `asset/manifest.json`). Prossima: fase 7, costruzione.

## Prossima azione
Fase 7 (`costruisci-sito`, percorso professionale): incremento 1 = ponte Python + test contro il backend reale con le condizioni di chiusura di `docs/architettura.md` §11-bis; poi scheletro Astro + React + TS (font Fontsource, token, sprite).

## Domande aperte
- Il redesign deve sostituire l'interfaccia servita da Flask o affiancarla? (fase 4)
- Endpoint JSON del percorso: proporlo al team (bozza in `docs/memoria/richieste-al-backend.md`);
  chi lo comunica e quando? (fase 4)
- Messa online prevista? Dove gira oggi il servizio del team? (fase 9)

## Da ricontrollare più avanti (assunzioni)
- Utenti primari = persone in sedia a rotelle (default dell'app), da confermare in fase 2.
- Fattibilità della mappa 3D con dati aperti (altezze edifici OSM): da verificare in fase 4.

## Termini già spiegati
(modalità professionale: spiegazioni solo su richiesta)

## Spese
Speso finora: 0 €. Servizi usati: OpenRouteService (piano gratuito, chiave della persona).

## Registro sessioni
- 2026-11-30: fasi 5 e 6 chiuse: mockup v3 e design system 2.0 approvati; asset prodotti da dati reali e disegnati (0 €), Remotion tagliato come da linea approvata.
- 2026-11-30: fase 5: Plastico scelto; design system 1.0 → 2.0 (segnali da cartello); critica dei cancelli 5/5b (5 con correzioni, 5b non passava) e correzioni applicate; pittogrammi v2; mockup v1 → v3 su dati reali.
- 2026-11-30: fase 5 aperta: concept Plastico, Segnaletica, Ora blu; critica indipendente; Plastico rivisto (Linea del percorso, marcatori, Atkinson Hyperlegible, 3D in MapLibre).
- 2026-11-30: fase 4 chiusa: ADR 001-006 (Astro accettato), revisione revisore-ingegneria applicata, contratto statico esteso a testi dei flash e punti `maps.Map`.
- 2026-11-30: fase 4: bug del backend sullo stato delle stazioni verificato e documentato; spike: RecordingMap, vista originale eseguita dal ponte, MapLibre 3D con edifici reali di Milano.
- 2026-11-30: fase 3: tipologia approvata, `docs/ux.md` scritto e revisionato (passa con correzioni applicate); 6 esempi eseguiti e categorie verificate (`docs/memoria/esempi-reali.md`); promesse ridimensionate al comportamento reale del backend.
- 2026-11-30: fase 2 chiusa, obiettivi approvati (T1 demo ≤ 30 s, T2 percorso ≤ 2 min, SUS ≥ 80), revisione esperto-ux applicata.
- 2026-11-30: fase 1 chiusa, brief approvato (`docs/brief.md`). Nota: Higgsfield via connettore non genera media.
- 2026-11-30: fork già esistente verificato e allineato; remote `origin`/`upstream`; branch
  `feature/frontend-redesign`; ambiente cloud `openaccessmap` (host e segreto ORS); stack locale
  OTP 2.7.0 + Flask avviato e percorso utente provato nel browser; tooling: contratto backend,
  sync upstream, compat-check (12/12), hook di inizio sessione; memoria in `docs/memoria/`;
  ricerca riferimenti (fruitful, ghost.ai, contralabs, animazioni allo scroll; revolut bloccato
  da anti-bot; Mobbin non disponibile senza piano a pagamento; 21st consultato).
