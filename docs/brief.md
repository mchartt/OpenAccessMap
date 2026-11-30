# Brief: OpenAccessMap (redesign del frontend)

> Bozza in costruzione (fase 1). Ogni riga viene da una risposta della persona o da un'assunzione
> approvata; il resto è "da chiarire" nel Registro della chiarezza in fondo.
> Fatti sul prodotto esistente: `docs/memoria/progetto.md` e `docs/memoria/contesto-design.md`.

## In una frase
*(da scrivere a fine fase)*

## L'attività o il progetto
OpenAccessMap: pianificatore di percorsi accessibili per Milano (OTP + ORS + dati OSM e scraper
ATM), sviluppato da un team del Politecnico. Questo incarico riguarda **solo il frontend**:
redesign completo, mantenuto compatibile con un backend che il team continua a sviluppare.

## Il pubblico
Quattro pubblici alla pari: persone in sedia a rotelle, persone con difficoltà di movimento,
accompagnatori e caregiver, pubblico generale curioso. Telefono e computer alla pari.
Regola di priorità: si progetta sul caso più vincolato; lo spettacolo è uno strato che si può ridurre.

## Il problema che il sito risolve per il visitatore
Chi ha difficoltà di movimento non sa prima se lungo la strada troverà gradini, marciapiedi senza
scivolo o un ascensore della metro guasto: lo scopre sul posto, quando è troppo tardi.
OpenAccessMap lo dice prima perché: (1) mostra ed evita gli ostacoli sui tratti a piedi;
(2) usa solo mezzi e stazioni accessibili e segnala gli ascensori guasti nell'ultima ora;
(3) calcola il percorso sulla velocità reale della persona.

## Cosa deve fare il visitatore (l'azione principale)
**Calcolare un percorso.** Registrazione e onboarding servono a salvare preferenze e luoghi.

## Contenuti disponibili e mancanti
Disponibili: dati reali del backend (percorsi, mezzi, 15.115 elementi OSM, stato stazioni),
6 percorsi dimostrativi, icone SVG, screenshot del README. Mancanti: *(da chiarire)*.

## Stile e sensazione
Richiesti: landing come "copertina" con effetti 3D e un omino che si muove; mappa con render 3D;
animazioni allo scroll come nei riferimenti. Priorità: prima UX, poi UI.

## Riferimenti
Piacciono: fruitful.com, ghost.ai, revolut.com, contralabs.com/creative-intelligence-report-2026
(perché: da chiarire). Analisi in `docs/memoria/riferimenti-design.md`.

## Vincoli
- Progetto universitario valutato da una docente; scadenza gennaio 2027.
- Budget 0 €: solo strumenti gratuiti (niente video o immagini generate a pagamento, hosting gratuito).
- Backend non modificabile; compatibilità permanente con upstream.
- Architettura ingegnerizzata ed estendibile con design pattern (Refactoring.Guru).
- Altri vincoli: *(da chiarire)*.

## Fuori dallo scopo
- Modifiche al backend (logica di routing, dati, DB).

## Registro della chiarezza
| Voce | Stato | Valore | Fonte |
|---|---|---|---|
| 1.1 Cos'è | chiaro | Pianificatore di percorsi accessibili a Milano; incarico = redesign frontend | repo + messaggio iniziale |
| 1.2 Nome | chiaro | OpenAccessMap (definitivo? da confermare) | repo |
| 1.4 Perché ora | chiaro | Progetto universitario assegnato da una docente e valutato: dare un approccio grafico nuovo al lavoro esistente per rendere l'app fruibile al pubblico | risposta giro 1 |
| Cliente / chi approva | chiaro | La docente (valutazione). Rapporto col team: si usa il backend così com'è | risposte giri 1-3 |
| 2.1 Visitatore principale | parziale | Quattro pubblici alla pari: chi usa la sedia a rotelle, chi ha difficoltà di movimento, accompagnatori/caregiver, pubblico curioso. Criterio: si progetta sul caso più vincolato (motorio/visivo); lo spettacolo è uno strato riducibile o disattivabile | risposta giro 2 + conferma giro 3 |
| 2.3 Provenienza e dispositivo | parziale | Telefono e computer alla pari; provenienza da chiarire | risposta giro 2 |
| 3.1 Problema del visitatore | chiaro | Non sapere prima se lungo la strada ci saranno gradini, marciapiedi senza scivolo o ascensori metro guasti: lo si scopre sul posto, troppo tardi | proposta confermata giro 3 |
| 3.2 Perché scegliere OAM | chiaro | (1) mostra ed evita gli ostacoli sui tratti a piedi; (2) solo mezzi e stazioni accessibili, ascensori guasti segnalati nell'ultima ora; (3) percorso calcolato sulla velocità reale della persona | proposta confermata giro 3 |
| 4.1 Azione principale | chiaro | Calcolare un percorso; la registrazione serve a salvare preferenze e luoghi | risposta giro 2 |
| 5.1 Pagine obbligatorie | chiaro (parziale) | landing/copertina, home, login, registrazione + onboarding, mappa | messaggio iniziale |
| 5.3 Foto/video propri | da chiarire | | |
| 5.4 Logo/colori esistenti | da chiarire | oggi nessun logo; nome in navbar "Path Planner" | screenshot |
| 6.1 Tre aggettivi | parziale | "eccezionale, ultra fruibile, molto bello"; animazioni fluide, moderno (da tradurre in scelte concrete) | risposta giro 1 |
| 6.2 Riferimenti e perché | parziale | 4 siti indicati, motivi da chiarire | messaggio iniziale |
| 6.3 Quanto movimento | parziale | 3D + scroll animati richiesti; compatibilità con accessibilità da chiarire | messaggi |
| 7.1 Budget | chiaro | 0 €: solo strumenti e servizi gratuiti | risposta giro 1 |
| 7.2 Scadenza | parziale | Gennaio 2027 (giorno esatto da chiarire) | risposta giro 1 |
| 7.4 Messa online | parziale | Online su hosting gratuito. Backend: si usa solo quanto già sviluppato e dichiarato dal team (nessun endpoint nuovo atteso). Hosting del backend online: da valutare in fase 9 con opzioni gratuite; intanto calcolo reale in locale | risposte giri 2-3 |
| 7.3 Chi mantiene | parziale | la persona (con Claude) per il frontend, il team per il backend | messaggio iniziale |
| Design pattern | chiaro | obbligatori dove risolvono un problema reale | messaggio fase 1 |
