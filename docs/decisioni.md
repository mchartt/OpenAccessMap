# Registro delle decisioni

Ogni decisione importante, anche quelle delegate ("decidi tu"). Le più recenti in alto.

| Data | Fase | Decisione | Alternative scartate | Motivo | Chi ha deciso |
|---|---|---|---|---|---|
| 2026-11-30 | 5 | Concept grafico **Plastico** (con le correzioni della critica) | Segnaletica, Ora blu | Identità, coerenza copertina-app, nessun rischio di marchi | Persona |
| 2026-11-30 | 4 | Linea di taglio: S1 (3D del percorso) → S5 profili → S6 stampa → Could → video Remotion; M13 minima = 4 capitoli statici + scena 3D essenziale | Tagliare la copertina 3D | Proteggere le Must e la copertina | Persona |
| 2026-11-30 | 4 | Frontend in Astro + isole React + TypeScript (ADR-001) | Vite SPA; Next.js | Copertina statica veloce, JS solo dove serve, nessun server Node | Persona |
| 2026-11-30 | 3 | Sedia a rotelle predefinita: No se alla registrazione si sceglie "Nessuna", Sì negli altri casi | Sempre Sì come il backend | Rispetta la risposta data; il backend riceve comunque un valore esplicito | Persona |
| 2026-11-30 | 3 | Tipo di difficoltà: Motoria, Visiva, Uditiva, Multiple, Altre, Nessuna, "Preferisco non indicarlo" (predefinito: campo vuoto, nessun consenso richiesto) | Campo testo libero; nessun predefinito | Dato sulla salute, minimizzazione GDPR | Persona |
| 2026-11-30 | 3 | Omino della copertina che cambia nel capitolo 2 secondo come si sceglie di muoversi | Solo carrozzina; solo a piedi | Mostra i 4 pubblici e che il percorso si adatta | Persona |
| 2026-11-30 | 3 | Account = pagina semplice (username, email in sola lettura, impostazioni del dispositivo, Esci), non pannello | Pannello a comparsa | Più accessibile da tastiera e lettore di schermo; poche informazioni modificabili | Claude (delegata) |
| 2026-11-30 | 3 | Se il sistema chiede movimento ridotto, il sito non riattiva gli effetti da solo; l'utente può farlo in modo esplicito da Accessibilità, con avviso | Bloccare sempre; ignorare la preferenza | Rispetta la scelta di sistema senza togliere controllo | Claude (delegata) |
| 2026-11-30 | 3 | Errori: niente testo tecnico visibile; "Copia dettagli per la segnalazione" copia il solo messaggio del backend senza traceback | Mostrare il traceback; nascondere tutto | Utile al team per segnalazioni, nessun rumore per l'utente | Claude (delegata) |
| 2026-11-30 | 3 | Infrastruttura = "Servizi lungo il percorso" (panchine, fontane, bar, bagni), con prova nei dati (`docs/memoria/esempi-reali.md`) | Chiedere al team | Mappatura verificata nei dati | Claude (delegata) |
| 2026-11-30 | 3 | Esempi nominati per partenza, arrivo e parametri, mai per esito (l'esito cambia con l'ora) | Nomi per esito ("con molti ostacoli") | Verificato eseguendo i 6 esempi | Claude (delegata) |
| 2026-11-30 | 3 | M2 rivista: ricerca indirizzi solo su richiesta esplicita, non mentre si scrive | Autocompletamento con attesa di 400 ms | La policy d'uso di Nominatim vieta l'autocompletamento lato client (da riverificare in fase 9) | Persona (approvata 2026-11-30) |
| 2026-11-30 | 2 | Asset video ed effetti: Remotion o altri strumenti gratuiti da codice; Higgsfield solo se gratuito; immagini create da noi; vietato AI slop | Video generati a pagamento | Budget 0 € e qualità specifica del progetto | Persona |
| 2026-11-30 | 1 | Si usa solo il backend già sviluppato e dichiarato: nessun endpoint nuovo atteso dal team. L'adattatore nel fork diventa la via principale per i dati della mappa 3D; la richiesta di endpoint resta una proposta facoltativa | Contare sull'endpoint del team | Indicazione della persona; non dipendere dai tempi del team | Persona |
| 2026-11-30 | 1 | Priorità tra i pubblici: progettare sul caso più vincolato, spettacolo come strato riducibile | Pubblico unico; priorità al curioso | Quattro pubblici alla pari richiesti; accessibilità come prodotto | Persona |
| 2026-11-30 | 1 | Requisito trasversale: architettura ingegnerizzata ed estendibile con design pattern Refactoring.Guru dove risolvono un problema reale (regola in `CLAUDE.md` §6) | Codice senza struttura esplicita; pattern ovunque | Il frontend deve evolvere con il backend per anni | Persona |
| 2026-11-30 | 0 | Dati per la mappa 3D: adattatore nel fork subito + richiesta di endpoint JSON al team; l'adattatore verrà sostituito quando l'endpoint esiste | Solo endpoint; solo adattatore | Non bloccarsi e restare allineati al backend nel lungo periodo | Persona |
| 2026-11-30 | 0 | Ordine: fasi 1-4 (brief, obiettivi, UX, architettura) prima di design e costruzione | Anticipare la landing; fermarsi al setup | Evitare di rifare lavoro; UX prima della UI come richiesto | Persona |
| 2026-11-30 | 0 | Modalità professionale | Guidata; rapida | Progetto con backend in evoluzione e team | Persona |
| 2026-11-30 | 0 | File condivisi toccati dal fork: solo `CLAUDE.md`, `.claude/settings.json`, `docs/`, `ops/`, `tests/compat/` (tutti nuovi, nessun file del backend modificato) | Modificare `.gitignore` o template | Zero superficie di conflitto con upstream | Claude (delegata dal mandato di setup) |
| 2026-11-30 | 0 | Integrazione upstream con merge `--no-ff` + tag di backup; `main` solo fast-forward | Rebase del branch frontend; merge automatici | Conserva la storia, conflitti visibili, rollback semplice; nessun merge incontrollato | Claude (delegata) |
| 2026-11-30 | 0 | Compatibilità verificata con contratto statico (AST) + test HTTP sul backend reale | Mock del backend; CI remota | Niente dati fittizi; niente infrastruttura superflua | Claude (delegata) |
| 2026-11-30 | 0 | Stack di sviluppo senza Docker (`ops/dev-up.sh`), stessa versione OTP del compose | Docker Compose ufficiale | Il compose usa percorsi assoluti dell'host e il socket Docker | Claude (delegata) |
| 2026-11-30 | 0 | Ambiente cloud personale `openaccessmap` con host espliciti e segreto ORS | Usare l'ambiente Default | Il Default vale per tutti i repository | Claude, approvato dalla persona nel prompt di creazione |
| 2026-11-30 | 0 | Revolut non analizzato | Aggirare la verifica anti-bot | Non si aggirano protezioni di siti terzi | Claude |
