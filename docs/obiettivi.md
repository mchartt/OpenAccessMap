# Obiettivi: OpenAccessMap (redesign del frontend)

Base: `docs/brief.md` (approvato 2026-11-30). Vincoli reali: `docs/memoria/backend.md`.
Revisione `esperto-ux` del 2026-11-30: `docs/revisioni/fase2-2026-11-30.md` (correzioni applicate).

## Obiettivo principale (uno solo)
**Entro la consegna di gennaio 2027, chi non conosce OpenAccessMap, in ciascuno dei quattro
pubblici, ottiene un percorso reale del backend senza aiuto, da telefono o computer, anche solo
con tastiera o con "riduci movimento" attivo:**
- **T1**: dalla landing a una demo reale aperta in **≤ 30 s**;
- **T2**: con account già creato, dalla home al **primo percorso proprio in ≤ 2 min**;
- **T3**: registrazione + percorso guidato misurati a parte (tempo ed esito per persona, nessuna
  soglia: serve a trovare gli attriti).

Misura: test di usabilità moderato con ≥ 5 persone, su una macchina con lo stack completo
(`ops/dev-up.sh`) finché il backend non è online (fase 9).

## Obiettivi secondari
| # | Obiettivo | Come si misura (KPI) | Partenza | Traguardo | Entro |
|---|---|---|---|---|---|
| O1 | Far capire il prodotto in 5 secondi | Test dei 5 secondi sulla landing: "cos'è?" e "cosa cliccheresti?" | da misurare sull'app attuale | ≥ 4 persone su 5 rispondono giuste | gen 2027 |
| O2 | Usabilità percepita eccellente | SUS dopo il test | da misurare sull'app attuale | media **≥ 80/100**; confronto con l'app attuale riportato come indicativo, ordine delle due app alternato tra i partecipanti | gen 2027 |
| O3 | Qualità tecnica dimostrabile | Lighthouse (telefono, rete rallentata) + axe | da misurare sull'app attuale | Accessibilità 100 su ogni pagina, 0 violazioni axe serie/critiche; Prestazioni ≥ 90 pagine operative, ≥ 75 landing con 3D | gen 2027 |

### Reclutamento dei partecipanti
Responsabile: la persona (studente). Canali gratuiti: servizio studenti con disabilità del
Politecnico, associazioni milanesi (es. di persone con disabilità motoria), conoscenti
anziani, compagni di corso. **Ripiego dichiarato**: se manca una persona in sedia a rotelle, il
compito si fa con un accompagnatore esperto e il limite si scrive nel rapporto di valutazione.

## Chi usa il sito (persone tipo)
Nomi di fantasia; situazioni plausibili dal brief, da validare con i test.

| Persona | Chi è | Dispositivo | Cosa cerca | Cosa la frena |
|---|---|---|---|---|
| **Giulia, 34** | Sedia a rotelle manuale, lavora in centro, si muove da sola | Telefono, a volte computer | Sapere se un indirizzo nuovo è raggiungibile in metro e se l'ascensore funziona oggi | Ha già trovato ascensori guasti; diffida delle app che "dicono accessibile" senza prove |
| **Franco, 72** | Cammina con il bastone, lento, vista non perfetta | Tablet o telefono con testo ingrandito | Un percorso corto, con panchine e bagni, sulla sua velocità | Testi piccoli, gesti complicati, troppe opzioni |
| **Sara, 45** | Organizza gli spostamenti del figlio in carrozzina elettrica e della madre anziana | Computer a casa, telefono fuori | Pianificare in anticipo, salvare i luoghi ricorrenti, impostazioni diverse per persona | Rifare la ricerca ogni volta, informazioni sparse |
| **Luca, 23** | Studente, scopre il progetto da link o presentazione (come la docente) | Computer o telefono | Capire in fretta cos'è e vederlo funzionare | Registrazione obbligatoria prima di vedere qualcosa |

## Storie d'uso
"Backend" = dati reali dal backend attuale, mai inventati. Vincoli tra parentesi quadre.

### Must
| # | Come... | voglio... | così che... | Criterio di accettazione |
|---|---|---|---|---|
| M1 | Luca | capire dalla landing cos'è e da dove partire | non perdo tempo | Dato un primo accesso (Lighthouse mobile, rete rallentata), quando la landing è visibile da 5 s anche senza 3D caricato, allora sono leggibili nome, frase del brief e due azioni: "Calcola un percorso" e "Guarda un esempio reale" |
| M2 | Giulia | cercare origine e destinazione scrivendo e scegliendo tra suggerimenti | non devo conoscere coordinate | Dato un testo ≥ 3 caratteri, quando premo Invio o "Cerca" (niente ricerca automatica mentre scrivo: policy d'uso di Nominatim), allora vedo fino a 5 suggerimenti del backend navigabili con frecce/Invio e annunciati al lettore di schermo; i suggerimenti fuori dall'area di Milano sono marcati "fuori area" e non selezionabili per il calcolo; con 0 risultati leggo "Nessun indirizzo trovato. Prova con via e numero civico, es. «Piazza Leonardo da Vinci 32»"; su errore il frontend ritenta 2 volte, poi "Ricerca non disponibile, riprova tra poco" |
| M3 | Giulia | indicare come mi muovo con parole chiare | il percorso è adatto a me | Dati i parametri del backend con valori predefiniti (sedia a rotelle = sì, solo a piedi = no, velocità 5 km/h), quando li imposto, allora la velocità si regola anche da tastiera a passi di 0,5 tra 0,5 e 10 km/h; nel test ≥ 4 persone su 5 spiegano ogni parametro con parole proprie |
| M4 | Giulia | calcolare sapendo cosa succede durante l'attesa | non penso che si sia bloccato | Dato un calcolo avviato, quando passano > 400 ms, allora vedo uno stato di attesa annunciato al lettore di schermo; dopo 15 s un messaggio che può volerci di più e il pulsante "Annulla"; sugli errori vedo un messaggio umano con cosa fare (classificato dal testo del backend, mai traceback); dopo un errore, un annullamento o un nuovo accesso per sessione scaduta ritrovo origine, destinazione e parametri già compilati |
| M5 | Giulia | vedere il percorso su una mappa con tratti a piedi e mezzi distinti | capisco dove passo | Dato un risultato, allora la mappa mostra tutto il percorso inquadrato, tratti a piedi e linee distinti per forma oltre che per colore, partenza e arrivo marcati. [Ripiego accettato se l'adattatore dati non è pronto: mappa folium del backend in iframe, ridisegnata nel contorno] |
| M6 | Franco | leggere il percorso come elenco di tappe | non dipendo dalla mappa | Dato un risultato, allora c'è l'elenco tappe (tipo, da, a, linea, orari, durata in minuti corretta) letto dal lettore di schermo nello stesso ordine del viaggio |
| M7 | Giulia | sapere quali ostacoli e facilitatori incontro e se le stazioni sono accessibili | decido prima di uscire | Dato un risultato con elementi, allora ogni ostacolo/facilitatore/infrastruttura ha nome, descrizione e link Street View raggiungibili da tastiera in un elenco testuale, e ogni salita/discesa mostra lo stato che il backend fornisce, con la sua fonte; finché il bug n. 6 di `richieste-al-backend.md` non è corretto dal team, lo stato per stazione non si presenta come verificato ("stato dell'ascensore non disponibile"); senza elementi è scritto esplicitamente. [Dipende dall'adattatore: se i dati non sono estraibili, ripiego = popup folium più testo di avviso, da verificare in fase 4] |
| M8 | Luca | provare un percorso reale senza registrarmi | vedo il valore subito | Dalla landing, in ≤ 2 clic/tap, apro uno dei 6 percorsi dimostrativi con nome comprensibile; la velocità è mostrata in km/h corretti; se il backend non risponde vedo "Demo non disponibile in questo momento" e la landing resta usabile |
| M9 | Sara | registrarmi, accedere e uscire | ritrovo i miei luoghi | Dato il modulo di registrazione, quando invio, allora i campi sono validati prima (email valida, password ≥ 8 caratteri, username 3-30 caratteri) e "username/email già usati" appare accanto al campo senza perdere i dati; dopo la registrazione entro senza riscrivere i dati; dati username o password errati, quando accedo, allora leggo "Username o password non corretti" senza perdere lo username; il logout è raggiungibile da ogni pagina |
| M10 | Sara | essere accompagnata all'inizio | configuro l'app una volta | Dato il modulo di registrazione, quando scelgo il tipo di difficoltà (Motoria, Visiva, Uditiva, Multiple, Altre, nessuna), allora finisce in `mobility_problem` all'invio; il percorso guidato successivo (≤ 4 passi, "Salta" sempre raggiungibile da tastiera) salva sedia a rotelle, solo a piedi e velocità **in questo dispositivo** e precompila la ricerca successiva. [Il backend non aggiorna `mobility_problem` dopo la registrazione né salva preferenze] |
| M11 | Sara | salvare un luogo come preferito e riusarlo | non rifaccio la ricerca | Durante una ricerca posso salvare origine/destinazione con un nome; prima del salvataggio leggo "Resterà nei preferiti: per ora non si può eliminare"; il salvataggio avviene anche se il calcolo poi fallisce (verificato); nomi duplicati segnalati prima dell'invio; con 0 preferiti l'elenco spiega come crearne uno |
| M12 | Franco | usare tutto con tastiera, lettore di schermo, testo grande, senza animazioni | il sito non mi esclude | WCAG 2.2 AA su tutte le pagine; con `prefers-reduced-motion` o l'interruttore "riduci effetti" nessuna animazione non essenziale e nessuno scroll guidato; zoom 200% senza perdita di contenuto; bersagli ≥ 44×44 px su telefono |
| M13 | Luca | vivere la landing come una scena cinematografica 3D con l'omino | capisco il prodotto e mi resta in mente | Dato un browser con WebGL, quando scorro, allora la scena racconta 4 capitoli con titolo testuale: (1) il problema, (2) scegli dove vai e come ti muovi, (3) gli ostacoli, prima di partire (aggirati dove possibile, mostrati se restano), (4) arrivo; senza WebGL o con movimento ridotto gli stessi 4 capitoli e titoli appaiono come immagini statiche e testo |
| M14 | Giulia | vedere origine e destinazione su una mappa prima del calcolo | controllo di aver scelto bene | Dati origine e destinazione scelte, allora entrambi i punti sono su una mappa di anteprima, inquadrati, con il testo dell'indirizzo leggibile accanto |
| M15 | Giulia | rivedere i parametri usati e correggere la ricerca | non riparto da zero | Dato un risultato, allora vedo il riepilogo (sedia a rotelle, a piedi, velocità in km/h, ora della richiesta in ora locale) e "Modifica ricerca" riapre il modulo già compilato |
| M16 | Giulia | passare tra mappa stradale e satellitare | riconosco i luoghi | Dato un risultato, posso cambiare fondo mappa da tastiera e con un controllo visibile |

### Should
| # | Come... | voglio... | così che... | Criterio di accettazione |
|---|---|---|---|---|
| S1 | Giulia | vedere il percorso in 3D sulla città e girarci intorno | "vedo dal vivo" dove vado | Dato un risultato, passo da 2D a 3D (edifici, percorso, ostacoli) e ritorno; solo dati reali via adattatore; senza WebGL resta il 2D |
| S2 | Giulia | rivedere il percorso tappa per tappa con la mappa che segue | mi preparo | Selezionando una tappa la mappa la inquadra; con movimento ridotto senza animazione di volo |
| S3 | Sara | una home dopo l'accesso con preferiti e ultime ricerche | riparto in un tocco | Home con i preferiti del backend e le ultime 5 ricerche di questo dispositivo, rilanciabili |
| S5 | Sara | salvare fino a 3 profili di parametri con un nome (es. "Marco", "Mamma") | pianifico per più persone | In questo dispositivo creo, rinomino ed elimino profili e ne scelgo uno prima del calcolo |
| S6 | Sara | stampare o salvare in PDF il risultato | lo do a chi accompagno | Stampa leggibile in bianco e nero con mappa, tappe, ostacoli e parametri [nessun link condivisibile: il risultato nasce da un POST] |

### Could
| # | Storia |
|---|---|
| C1 | Tema chiaro e scuro con scelta manuale |
| C2 | Statistiche rispettose della privacy (Umami gratuito, senza cookie) |
| C4 | Inglese |

### Won't (non ora)
| # | Storia | Perché |
|---|---|---|
| W1 | Segnalare un nuovo ostacolo | Nessuna funzione nel backend (prevista dal team): interfaccia pronta ad accoglierla |
| W2 | Modificare o cancellare preferiti | Nessuna rotta nel backend |
| W3 | Percorsi alternativi da confrontare | Il backend restituisce un solo itinerario |
| W4 | Navigazione GPS in tempo reale | Fuori scopo |
| W5 | Preferenze salvate nell'account | Il backend non le memorizza |
| W6 | (ex S4) Sapere quali ostacoli il percorso ha evitato | Non osservabile dal ponte: il backend non espone le barriere scartate nei ricalcoli (fase 4) |

## Scenari principali (passo per passo)
**A. Giulia, telefono, prima visita.** Link → landing: legge cosa fa OpenAccessMap → "Calcola un
percorso" senza scorrere la scena → registrazione (tipo di difficoltà: Motoria) → percorso guidato:
sedia a rotelle, 3,5 km/h → ricerca: "Politecnico" → suggerimento; destinazione "Duomo" → anteprima
dei due punti (M14) → salva "Duomo" come preferito (avviso: non eliminabile) → calcola (attesa
3-6 s visibile) → risultato: mappa, fermate di salita e discesa (stato dell'ascensore non disponibile, finché il bug n. 6 resta), elenco tappe, ostacoli con Street View.
*Varianti*: geocoding in errore → ritento automatico poi messaggio; calcolo fallito dopo aver
salvato il preferito → messaggio umano, modulo ancora compilato, il preferito resta (spiegato);
sessione scaduta → nuovo accesso e modulo ripristinato.

**B. Luca o la docente, computer, nessun account.** Landing → scorre i 4 capitoli 3D con l'omino →
"Guarda un esempio reale" → "Centro storico tra molti ostacoli" → risultato reale → invito a
registrarsi per salvare i luoghi. *Variante backend spento*: "Demo non disponibile in questo
momento", la landing resta navigabile e comprensibile.

**C. Franco, tablet, testo ingrandito, movimento ridotto.** Landing statica con i 4 capitoli in
testo e immagini → "Calcola un percorso" → spiegazione in una riga che serve un account, con
alternativa "Guarda un esempio" → registrazione con tastiera virtuale, validazione chiara →
percorso guidato: sedia a rotelle no, velocità 2,5 km/h → ricerca e calcolo → legge l'elenco tappe
e le panchine/bagni lungo il percorso.

**D. Sara, computer, utente abituale (solo storie Must).** Accede → sceglie "Casa" e "Scuola" dai
preferiti → imposta a mano i parametri del figlio (sedia a rotelle sì, 4 km/h) → calcola →
risultato → "Modifica ricerca": stessi punti con i parametri della madre (sedia a rotelle no,
2 km/h) → secondo risultato. Con S3 e S5 lo scenario si accorcia (home e profili).

## Come misureremo
- **Test di usabilità moderato** (gratuito): ≥ 5 persone, compiti T1-T3 dagli scenari, cronometro,
  SUS, test dei 5 secondi; stessi compiti sull'app attuale come partenza, ordine alternato.
- **Lighthouse e axe** automatici in `verifica-sito` e nel `compat-check`.
- Statistiche web facoltative (C2).

## Requisiti non funzionali
| Area | Requisito | Obiettivo | Come si misura |
|---|---|---|---|
| Prestazioni | LCP telefono, pagine operative | ≤ 2,5 s | Lighthouse mobile, `web-vitals` |
| Prestazioni | LCP landing | ≤ 2,5 s con copertina statica; scena 3D caricata dopo, progressiva | Lighthouse, scheda Rete |
| Prestazioni | INP | ≤ 200 ms | Lighthouse/`web-vitals` |
| Prestazioni | CLS | ≤ 0,1 | Lighthouse |
| Prestazioni | JS iniziale | ≤ 170 KB compressi per pagina; 3D e video in pacchetti separati su richiesta | report della build |
| Prestazioni | Fluidità 3D | ≥ 50 fps computer medio, ≥ 30 fps telefono medio; qualità adattiva sotto soglia | contatore fps in sviluppo |
| Prestazioni | Lighthouse Prestazioni | ≥ 90 pagine operative, ≥ 75 landing | `npx lighthouse` telefono |
| Accessibilità | Conformità | WCAG 2.2 AA; Lighthouse Accessibilità 100; 0 violazioni axe serie/critiche | axe, tastiera, NVDA/VoiceOver sulle pagine principali |
| Accessibilità | Contrasto | 4,5:1 testo, 3:1 testo grande, icone e linee della mappa | script contrasti |
| Accessibilità | Movimento | `prefers-reduced-motion` + interruttore "riduci effetti" | emulazione browser |
| Accessibilità | Alternative al 3D | ogni informazione di scena e mappa 3D disponibile in testo/2D | revisione + test |
| Compatibilità | Browser | ultime 2 versioni Chrome, Edge, Firefox, Safari; iOS Safari 16+; Android Chrome | Playwright (Chromium, WebKit, Firefox) + prova manuale |
| Compatibilità | Larghezze | 320-1920 px senza scroll orizzontale | foto a 390, 768, 1440 |
| Sicurezza | Segreti | nessuna chiave nel codice del browser (ORS resta nel backend) | ricerca nel bundle |
| Sicurezza | Intestazioni | HTTPS, CSP, `X-Content-Type-Options`, `Referrer-Policy` sul frontend pubblicato | `curl -I` |
| Privacy | Cookie | solo il cookie di sessione del backend; nessun tracciamento senza consenso | rete al primo caricamento |
| Privacy | Dati | solo quelli già chiesti dal backend; preferenze locali nel dispositivo, cancellabili | revisione |
| Compatibilità backend | Contratto | `ops/compat-check.sh` verde dopo ogni integrazione upstream; accesso al backend solo tramite un unico strato di adattamento | script |
| Manutenibilità | Estensione | nuovo tipo di elemento, nuova fonte dati del percorso, nuova pagina: file nuovi + registrazione, nessuna modifica a componenti esistenti (pattern documentati) | test di estendibilità in fase 4 |
| Manutenibilità | Qualità codice | lint, tipi e test senza errori; metriche entro soglia | `metriche-codice.mjs`, build |
| Disponibilità | Frontend | statico su hosting gratuito, ≥ 99% | piattaforma |
| Disponibilità | Backend non raggiungibile | landing e pagine informative funzionano; ricerca, calcolo e demo mostrano un messaggio chiaro con cosa fare | test con backend spento |
| Costi | Mensili | 0 € | piani gratuiti |

## Registro della chiarezza
| Voce | Stato | Valore | Fonte |
|---|---|---|---|
| Obiettivo principale T1-T3 | chiaro (approvato 2026-11-30) | demo ≤ 30 s, primo percorso ≤ 2 min, registrazione misurata a parte | proposta + revisione UX |
| KPI O1-O3 | chiaro (approvato 2026-11-30) | 5 secondi, SUS ≥ 80, Lighthouse/axe | proposta |
| Priorità M13 (landing 3D) Must | chiaro (approvato 2026-11-30) | centrale nella valutazione grafica | proposta |
| Priorità S1 (mappa 3D) Should | chiaro (approvato 2026-11-30) | dipende dall'adattatore (fase 4) | proposta |
| Reclutamento test | chiaro (approvato 2026-11-30) | la persona, canali gratuiti, ripiego dichiarato | proposta |
