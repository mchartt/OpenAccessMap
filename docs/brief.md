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

## Il problema che il sito risolve per il visitatore
*(da chiarire)*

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
| Cliente / chi approva | chiaro (parziale) | La docente (valutazione). Accordo del team backend: da chiarire | risposta giro 1 |
| 2.1 Visitatore principale | parziale | Quattro pubblici alla pari: chi usa la sedia a rotelle, chi ha difficoltà di movimento, accompagnatori/caregiver, pubblico curioso. Criterio di priorità tra loro: da confermare (proposta: progettare sul caso più vincolato) | risposta giro 2 |
| 2.3 Provenienza e dispositivo | parziale | Telefono e computer alla pari; provenienza da chiarire | risposta giro 2 |
| 3.1 Problema del visitatore | da chiarire | | |
| 3.2 Perché scegliere OAM | da chiarire | | |
| 4.1 Azione principale | chiaro | Calcolare un percorso; la registrazione serve a salvare preferenze e luoghi | risposta giro 2 |
| 5.1 Pagine obbligatorie | chiaro (parziale) | landing/copertina, home, login, registrazione + onboarding, mappa | messaggio iniziale |
| 5.3 Foto/video propri | da chiarire | | |
| 5.4 Logo/colori esistenti | da chiarire | oggi nessun logo; nome in navbar "Path Planner" | screenshot |
| 6.1 Tre aggettivi | parziale | "eccezionale, ultra fruibile, molto bello"; animazioni fluide, moderno (da tradurre in scelte concrete) | risposta giro 1 |
| 6.2 Riferimenti e perché | parziale | 4 siti indicati, motivi da chiarire | messaggio iniziale |
| 6.3 Quanto movimento | parziale | 3D + scroll animati richiesti; compatibilità con accessibilità da chiarire | messaggi |
| 7.1 Budget | chiaro | 0 €: solo strumenti e servizi gratuiti | risposta giro 1 |
| 7.2 Scadenza | parziale | Gennaio 2027 (giorno esatto da chiarire) | risposta giro 1 |
| 7.4 Messa online | parziale | Online su hosting gratuito. Dove gira il backend (OTP ~6 GB RAM): da chiarire | risposta giro 2 |
| 7.3 Chi mantiene | parziale | la persona (con Claude) per il frontend, il team per il backend | messaggio iniziale |
| Design pattern | chiaro | obbligatori dove risolvono un problema reale | messaggio fase 1 |
