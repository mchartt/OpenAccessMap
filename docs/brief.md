# Brief: OpenAccessMap (redesign del frontend)

> Ogni riga viene da una risposta della persona o da un'assunzione da lei approvata (vedi Registro
> della chiarezza in fondo). Fatti sul prodotto esistente: `docs/memoria/progetto.md`,
> `docs/memoria/contesto-design.md`.

## In una frase
**OpenAccessMap fa vedere prima di uscire, a chi si muove con difficoltà a Milano e a chi lo
accompagna, il percorso davvero percorribile: ostacoli, mezzi e ascensori accessibili, sui suoi
tempi.**

## L'attività o il progetto
OpenAccessMap è un pianificatore di percorsi accessibili per Milano, sviluppato da un team del
Politecnico (OpenTripPlanner per i mezzi, OpenRouteService per i tratti a piedi, ostacoli da
OpenStreetMap, stato degli ascensori metro dallo scraper ATM). Questo incarico è un **progetto
universitario valutato da una docente**: dare un approccio grafico e di esperienza nuovo al lavoro
già fatto, per rendere l'applicazione fruibile al pubblico. Riguarda **solo il frontend**, che
deve restare compatibile con il backend che il team continua a sviluppare.

## Il pubblico
Quattro pubblici alla pari:
1. persone in sedia a rotelle;
2. persone con difficoltà di movimento (anziani, stampelle, passeggini, disabilità temporanee);
3. accompagnatori e caregiver che pianificano per altri;
4. pubblico generale curioso (inclusa la docente che valuta).

Telefono e computer con la stessa cura. **Regola di priorità**: si progetta sul caso più
vincolato (motorio e visivo); lo spettacolo è uno strato che si può ridurre o disattivare.

## Il problema che il sito risolve per il visitatore
Chi ha difficoltà di movimento non sa prima se lungo la strada troverà gradini, marciapiedi senza
scivolo o un ascensore della metro guasto: lo scopre sul posto, quando è troppo tardi.
Perché OpenAccessMap e non una mappa qualsiasi:
1. mostra ed evita gli ostacoli sui tratti a piedi;
2. evita mezzi e fermate non accessibili (lo stato per singola stazione dipende dalla correzione di un bug del backend, vedi `docs/memoria/richieste-al-backend.md` n. 6);
3. calcola il percorso sulla velocità reale della persona.

## Cosa deve fare il visitatore (l'azione principale)
**Calcolare un percorso.** Registrazione e percorso guidato (onboarding) servono a salvare
preferenze e luoghi; i percorsi dimostrativi permettono di provarlo senza account.

## Pagine richieste
Landing/copertina che presenta il progetto (3D, omino che si muove nella scena), home, accesso,
registrazione con percorso guidato, mappa con vista 3D del percorso. Prima la UX, poi la UI.

## Contenuti disponibili e mancanti
- Disponibili: dati reali del backend (percorsi, mezzi, 15.115 elementi OSM, stato stazioni),
  6 percorsi dimostrativi, 5 icone SVG.
- Testi dell'interfaccia: li scriviamo noi, revisione della persona.
- Foto e video propri: nessuno. Le immagini nascono dal codice (3D, illustrazione) o da risorse
  gratuite con licenza registrata.

## Stile e sensazione
- Eccezionale, molto bello, moderno, ultra fruibile.
- **Animazioni fluide, inaspettate, mai viste**; scroll come un film; effetti 3D.
- Movimento **cinematografico a strati**: pieno nella landing, solo funzionale nelle pagine
  operative (ricerca, mappa); con "riduci movimento" del sistema tutto diventa statico e
  completamente usabile.

## Riferimenti
- Piacciono, per gli effetti, le animazioni inattese, lo scroll tipo film e il 3D:
  ghost.ai (oggetto 3D che si scompone a strati), contralabs (scene cinematografiche, sentiero di
  luce come metafora), fruitful (chiarezza della singola azione, elemento fisso con passi),
  revolut (non analizzabile da noi).
- Analisi completa: `docs/memoria/riferimenti-design.md`.

## Vincoli
- Valutazione universitaria; scadenza **gennaio 2027**.
- Budget **0 €**: solo strumenti e servizi gratuiti (niente video o immagini generate a
  pagamento; hosting gratuito).
- Online su hosting gratuito. Il backend si usa così com'è (nessun endpoint nuovo atteso);
  dove ospitarlo online si decide in fase 9, intanto il calcolo reale gira in locale.
- Backend non modificabile; compatibilità permanente con upstream.
- Architettura ingegnerizzata ed estendibile con design pattern (Refactoring.Guru).
- Accessibilità almeno WCAG 2.2 AA (il prodotto è sull'accessibilità).

## Fuori dallo scopo
- Modifiche al backend (routing, dati, DB, nuove rotte nei suoi file).
- Contributi comunitari di ostacoli (previsti dal team in futuro: l'interfaccia resta pronta ad
  accoglierli, non li costruiamo ora).
- Video o immagini generate a pagamento.

## Decisioni confermate in chiusura (2026-11-30)
1. Nome **OpenAccessMap** invariato; **logo, design system e branding nuovi**, creati da noi.
2. Interfaccia in **italiano** (testi comunque separati dal codice).
3. Asset: video con Higgsfield se gratuito, altrimenti generati da noi (codice/3D registrato);
   immagini create da noi. **Vietato l'"AI slop"**: niente testi generici o gonfiati, niente
   immagini stereotipate o artefatti tipici da generatore. Ogni asset e testo deve essere
   specifico di OpenAccessMap, verificabile e curato.
4. Il redesign **sostituisce** l'interfaccia attuale conservando tutte le funzioni (comprese le
   6 demo), che vanno **ripensate e modernizzate a fondo**, non solo ridipinte.
5. Provenienza dei visitatori (link diretto, presentazione, QR): assunzione approvata.

## Registro della chiarezza
| Voce | Stato | Valore | Fonte |
|---|---|---|---|
| 1.1 Cos'è | chiaro | Pianificatore di percorsi accessibili a Milano; incarico = redesign frontend | repo + messaggio iniziale |
| 1.2 Nome | chiaro | OpenAccessMap; logo, design system e branding nuovi | conferma brief |
| 1.4 Perché ora | chiaro | Progetto universitario valutato da una docente: nuovo approccio grafico per rendere l'app fruibile al pubblico | giro 1 |
| Cliente / chi approva | chiaro | La docente; backend usato così com'è | giri 1-3 |
| 2.1 Visitatore principale | chiaro | Quattro pubblici alla pari, regola: caso più vincolato | giri 2-3 |
| 2.3 Dispositivo | chiaro | Telefono e computer alla pari | giro 2 |
| 2.3 Provenienza | assunzione approvata | Link diretto, presentazione, QR | conferma brief |
| 2.4 Lingua | chiaro | Italiano | conferma brief |
| 3.1 Problema | chiaro | Ostacoli e ascensori guasti scoperti solo sul posto | giro 3 |
| 3.2 Perché OAM | chiaro | Ostacoli aggirati dove possibile e mostrati; mezzi e fermate non accessibili evitati (stato per fermata non disponibile per il bug n. 6); velocità reale (formulazione precisata nelle fasi 3-4 sul codice) | giro 3 |
| 4.1 Azione principale | chiaro | Calcolare un percorso | giro 2 |
| 5.1 Pagine | chiaro | Landing, home, accesso, registrazione + onboarding, mappa 3D | messaggio iniziale |
| 5.2-5.3 Contenuti e asset | chiaro | Dati reali del backend; video Higgsfield se gratis o generati da noi; immagini nostre; no AI slop | conferma brief |
| 5.4 Logo/colori | chiaro | Si creano da zero (logo, design system, branding) | conferma brief |
| 6.1 Aggettivi | chiaro | Eccezionale, ultra fruibile, molto bello, moderno, animazioni fluide | giro 1 |
| 6.2 Riferimenti | chiaro | Effetti, animazioni inattese mai viste, scroll tipo film, 3D | giro 4 |
| 6.3 Movimento | chiaro | Cinematografico a strati, riducibile | giro 4 + regola A |
| 7.1 Budget | chiaro | 0 € | giro 1 |
| 7.2 Scadenza | chiaro | Gennaio 2027 (giorno esatto facoltativo) | giro 1 |
| 7.3 Chi mantiene | chiaro | La persona (con Claude) il frontend; il team il backend | messaggio iniziale |
| 7.4 Online | chiaro | Hosting gratuito; backend online da valutare in fase 9 | giri 2-3 |
| Design pattern | chiaro | Dove risolvono un problema reale | messaggio fase 1 |

### Contraddizioni controllate
- "Ultra fruibile" contro "animazioni inaspettate, scroll tipo film": risolta dalla regola dei
  pubblici (strato riducibile, movimento funzionale nelle pagine operative).
- "Online gratis" contro backend pesante (OTP ~6 GB): rinviata a fase 9 con un rischio dichiarato;
  il frontend resta pubblicabile da subito.
- Budget 0 € contro stile cinematografico: risolta, il film si fa in puro codice (WebGL e
  animazioni allo scroll), senza video generati.
