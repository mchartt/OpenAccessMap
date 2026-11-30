# Stato del progetto: OpenAccessMap (redesign frontend)

- **Modalità**: professionale (`sito-professionale`: ADR, requisiti misurabili, test prima del codice, revisori a ogni cancello)
- **Dove si lavora**: spazio di lavoro cloud Claude, ambiente `openaccessmap`
- **Repository GitHub**: fork https://github.com/mchartt/OpenAccessMap, branch `feature/frontend-redesign`
  (sessione cloud del 2026-11-30 sera: lavoro su `claude/gifted-mayer-ewj8sp`, partito da `feature/frontend-redesign`, con PR in bozza verso di essa;
  sessione successiva: `claude/wizardly-heisenberg-59ktqj`, spinto anche sul branch della PR #1
  in avanzamento veloce, su indicazione della persona)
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
- [ ] 7. Costruzione (`costruisci-sito` / `sito-film`) — IN CORSO: incrementi 1-5 fatti su 7
- [ ] 8. Verifica (`verifica-sito`)
- [ ] 9. Messa online (`deploy-sito`) — ONLINE su Render gratuito: https://openaccessmap.onrender.com; mancano le variabili segrete (ORS, FLASK_SECRET_KEY, Supabase) da inserire nel pannello (`deploy/render/LEGGIMI.md`)
- [ ] 10. Ricetta e manuale (`libreria-ricette`)

## Fase corrente
Fase 7 in corso (`docs/architettura.md` §11-bis):
- [x] 1. Ponte `bridge/` + test contro il backend reale: 21/21 (anche Python 3.10); tutte le condizioni
  di chiusura dimostrate (concorrenza, registrazione + accesso automatico, `/classic` con sessione
  condivisa, guardia `X-OAM-Client`/`Origin`, invarianti sui 6 esempi).
- [x] 2. Scheletro frontend `frontend/` (Astro 7.4 + React 19 + TS 6, versioni bloccate): dominio con
  invarianti, porte, adattatori del ponte, facciata; Vitest su fixture registrate dal ponte reale.
- [x] 3. Risultato via Esempi: `/esempi/`, `/esempi/1..6/` (mappa MapLibre gesso, Linea del percorso,
  segnali, stati di attesa ed errore, ripiego folium); copertina statica provvisoria; 404.
- [x] 4. Pianifica + calcolo (M2, M3, M4, M11, M14, M15) provati nel browser col backend reale:
  ricerca a combobox con "fuori area" (`service-area.json` da `ops/service_area.py`), preferito
  salvato e riletto, anteprima, "Come ti muovi", attesa > 400 ms, Annulla dopo 15 s, errore di
  rete, sessione scaduta con modulo ripristinato da `sessionStorage`, "Modifica ricerca"; axe
  WCAG 2.2 AA 0 violazioni a 1440 e 390; foto `docs/context/fase7/pianifica-*.png`.
- [x] 5. Accesso, registrazione, Benvenuto (M9, M10), provati col backend reale: validazione nel
  browser con riepilogo e errori accanto ai campi, username conservato e password svuotata dopo un
  errore, duplicato accanto al campo, accesso automatico dopo la registrazione, Benvenuto in 4 passi
  che precompila Pianifica (`oam.profile.v1`), «Riduci effetti», «Esci» da ogni pagina,
  `?dopo=` solo interno; tipo di difficoltà salvato solo con consenso (verificato nel database);
  axe 0 violazioni; foto `docs/context/fase7/account-*.png`.
- [ ] 6. Home dell'app: preferiti, ultime ricerche, profili (S3, S5)
- [ ] 7. Vista 3D (S1, S2) — prima voce della linea di taglio
- [ ] in parallelo: copertina con scena 3D e capitoli (M13); menu telefono a pannello; «Riduci effetti»;
  pagine Il progetto, Accessibilità, Privacy
Revisioni di metà fase (revisore-ingegneria + critico-design) dopo l'incremento 3, rilanciate e
salvate in `docs/revisioni/fase7-meta-*.md`: tutti i rilievi bloccanti e materiali corretti
(font del sistema applicati, menu a pannello sotto 768 px, segnali senza sovrapposizioni, zoom
44 px, elementi raggruppati, porte separate dagli adattatori, richiesta con marchio di tipo,
memento persistente, annullamento classificato, ripiego della mappa reattivo, ponte con errori
JSON, origini pubbliche configurabili, health con cache). Metriche motivate in
`docs/revisioni/fase7-metriche-frontend.txt`.
Verifiche: Vitest 91/91, ponte 24/24 contro il backend reale, `astro check`, `tsc`, `eslint`
puliti, build ok, `verifica-pagina controlli` 0 errori su /pianifica/, /esempi/, /esempi/5/.

## Prossima azione
Fase 9: sito online su Render gratuito. La persona inserisce nel pannello di Render
`ORS_API_KEY`, `FLASK_SECRET_KEY` e le 4 variabili Litestream di Supabase (`deploy/render/LEGGIMI.md`);
poi controlli di fumo completi (calcolo, preferito, ripristino del database dopo un riavvio). Completare l'informativa (`frontend/src/content/privacy.ts`, voci `[DA FORNIRE]`).
Dopo: incremento 6 (Home dell'app: preferiti, ultime ricerche, profili; S3, S5). Revisioni degli
incrementi 4-5 applicate (`docs/revisioni/fase7-inc45-*.md`: bloccante di sicurezza B1 corretto);
restano aperte le metriche elencate in `docs/revisioni/fase7-metriche-frontend.txt`.
Avvio in sviluppo: `ops/dev-up.sh` (OTP + backend :5000), `ops/bridge-up.sh` (ponte + sito :5100),
`cd frontend && npm run build` (il ponte serve `frontend/dist`) oppure `npm run dev` (proxy verso :5100).

## Domande aperte
- Cookie di sessione `SameSite=Lax` impostato dal ponte sulla configurazione di `main.app`
  (protegge i POST di `/classic`, non tocca i file del backend): da confermare.
- Nomi degli indirizzi delle pagine scelti in italiano (`/esempi/`, `/pianifica/`, `/accedi/`,
  `/registrati/`, `/benvenuto/`, `/progetto/`, `/accessibilita/`, `/privacy/`): confermare.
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
- 2026-11-30 (notte, cloud, 2): PR #1 unita; Render scartato (gratuito 512 MB < ~1,2 GB di OTP);
  scelta della persona: Oracle Always Free + Litestream su Supabase; kit `deploy/oracle/` provato
  qui con Docker (build, HTTPS, flusso reale, ripristino del database); informativa privacy in
  bozza e campo salute di nuovo attivo.
- 2026-11-30 (notte, cloud): revisioni di metà fase 7 rilanciate (i rapporti della sessione
  precedente non erano salvati) e applicate; nuovo ambiente cloud "OpenAccessMap" con segreto ORS
  (il precedente non era più disponibile); incremento 4 Pianifica completo e provato col backend
  reale; difetto trovato nel flusso reale (preferito appena salvato segnalato come duplicato) e
  corretto.
- 2026-11-30 (sera, cloud): fase 7 aperta; incrementi 1-3; `superdesign` non utilizzabile (login
  impossibile senza browser nella sessione cloud): UI scritta direttamente seguendo il mockup v3
  approvato con il metodo `frontend-design`; ORS gratuito al limite (429) durante i test: gestito come
  servizio esterno.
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
