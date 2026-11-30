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
*(da chiarire)*

## Il problema che il sito risolve per il visitatore
*(da chiarire)*

## Cosa deve fare il visitatore (l'azione principale)
*(da chiarire)*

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
| 1.4 Perché ora | da chiarire | | |
| Cliente / chi approva | da chiarire | | |
| 2.1 Visitatore principale | da chiarire | (assunzione possibile: persona in sedia a rotelle) | |
| 2.3 Provenienza e dispositivo | da chiarire | | |
| 3.1 Problema del visitatore | da chiarire | | |
| 3.2 Perché scegliere OAM | da chiarire | | |
| 4.1 Azione principale | da chiarire | | |
| 5.1 Pagine obbligatorie | chiaro (parziale) | landing/copertina, home, login, registrazione + onboarding, mappa | messaggio iniziale |
| 5.3 Foto/video propri | da chiarire | | |
| 5.4 Logo/colori esistenti | da chiarire | oggi nessun logo; nome in navbar "Path Planner" | screenshot |
| 6.1 Tre aggettivi | da chiarire | | |
| 6.2 Riferimenti e perché | parziale | 4 siti indicati, motivi da chiarire | messaggio iniziale |
| 6.3 Quanto movimento | parziale | 3D + scroll animati richiesti; compatibilità con accessibilità da chiarire | messaggi |
| 7.1 Budget | da chiarire | | |
| 7.2 Scadenza | da chiarire | | |
| 7.3 Chi mantiene | parziale | la persona (con Claude) per il frontend, il team per il backend | messaggio iniziale |
| Design pattern | chiaro | obbligatori dove risolvono un problema reale | messaggio fase 1 |
