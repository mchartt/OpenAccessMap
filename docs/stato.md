# Stato del progetto: OpenAccessMap (redesign frontend)

- **Modalità**: da scegliere (guidata | rapida) — domanda aperta
- **Percorso**: cinematic-web-builder (`crea-sito`); proposto il percorso professionale
- **Dove si lavora**: spazio di lavoro cloud Claude, ambiente `openaccessmap`
- **Repository GitHub**: fork https://github.com/mchartt/OpenAccessMap, branch `feature/frontend-redesign`
- **Upstream**: https://github.com/Alberto-Pini-Polimi/OpenAccessMap (sola lettura)
- **Partito da una ricetta?**: no
- **Vincolo permanente**: backend non modificabile; compatibilità continua con upstream (vedi `CLAUDE.md`)

## Mappa delle fasi
- [x] 0. Setup strumenti e ambiente (fork, remote, branch, stack locale, tooling sync/compatibilità)
- [ ] 1. Idea chiarita (`intervista-idea`): brief del redesign
- [ ] 2. Obiettivi (`obiettivi-sito`)
- [ ] 3. Tipologia e UX (`tipologia-sito`, `esperto-ux`): mappa pagine, onboarding, percorsi
- [ ] 4. Architettura e tecnologia (`architettura-sito`): dove vive il frontend, adapter, 3D
- [ ] 5. Design (`design-sito`)
- [ ] 6. Asset (`crea-asset`)
- [ ] 7. Costruzione (`costruisci-sito` / `sito-film`)
- [ ] 8. Verifica (`verifica-sito`)
- [ ] 9. Messa online (`deploy-sito`): da chiarire se previsto
- [ ] 10. Ricetta e manuale (`libreria-ricette`)

## Fase corrente
Fase 0 chiusa. In attesa delle risposte della persona per aprire la fase 1.

## Prossima azione
La persona sceglie modalità e conferma come conciliare "non scegliere ancora lo stile" con la
richiesta di costruire landing e pagine interne; poi si apre `intervista-idea` sul brief.

## Domande aperte
- Modalità guidata o rapida? (fase 0, blocca: sì)
- Ordine: completare fasi 1-4 (brief, obiettivi, UX, architettura) prima del design, oppure
  anticipare la costruzione di landing e pagine? (fase 0, blocca: sì)
- Il redesign deve sostituire l'interfaccia servita da Flask o affiancarla? (fase 4)
- Serve un endpoint JSON del percorso dal team backend per la mappa 3D? (fase 4, vedi
  `docs/memoria/richieste-al-backend.md`)
- Messa online prevista? Dove gira oggi il servizio del team? (fase 9)

## Da ricontrollare più avanti (assunzioni)
- Utenti primari = persone in sedia a rotelle (default dell'app), da confermare in fase 2.
- Fattibilità della mappa 3D con dati aperti (altezze edifici OSM): da verificare in fase 4.

## Termini già spiegati
(nessuno ancora: la modalità non è stata scelta)

## Spese
Speso finora: 0 €. Servizi usati: OpenRouteService (piano gratuito, chiave della persona).

## Registro sessioni
- 2026-11-30: fork già esistente verificato e allineato; remote `origin`/`upstream`; branch
  `feature/frontend-redesign`; ambiente cloud `openaccessmap` (host e segreto ORS); stack locale
  OTP 2.7.0 + Flask avviato e percorso utente provato nel browser; tooling: contratto backend,
  sync upstream, compat-check (12/12), hook di inizio sessione; memoria in `docs/memoria/`;
  ricerca riferimenti (fruitful, ghost.ai, contralabs, animazioni allo scroll; revolut bloccato
  da anti-bot; Mobbin non disponibile senza piano a pagamento; 21st consultato).
