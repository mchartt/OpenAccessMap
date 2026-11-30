# UX: OpenAccessMap (redesign del frontend)

Fase 3, tipologia ed esperienza. Fonti approvate: `docs/brief.md`, `docs/obiettivi.md` (storie
M1-M16, S1-S6, scenari A-D), `docs/tipologia.md` (mappa e navigazione). Fatti sul backend:
`docs/memoria/backend.md`, più la lettura diretta di `app/main.py`, `app/ORS_routing.py`,
`app/router.py`, `app/templates/login.html` e `app/DB/init_db.py` (2026-11-30, `upstream/main@05db4db`).
Qui si decidono esperienza, struttura, comportamento e parole. Palette, font, layout e stile
grafico sono della fase 5.

Convenzioni: **[ASSUNZIONE]** = ipotesi da validare; **[VERIFICATO]** = letto nel codice o
osservato; **[FASE 4]** = dipende dall'adattatore dati o dall'architettura.

---

## 1. Persone tipo e compiti

Le quattro persone di `obiettivi.md`. Le frequenze sono [ASSUNZIONE]: nessun dato d'uso reale
esiste oggi, si verificano nei test.

| Persona | Contesto d'uso | Compiti principali, in ordine | Frequenza [ASSUNZIONE] | Successo atteso |
|---|---|---|---|---|
| **Giulia, 34**, sedia a rotelle manuale | Telefono, spesso prima di uscire o in movimento; a volte computer | 1. Calcolare un percorso verso un indirizzo nuovo. 2. Controllare se le stazioni di salita e discesa sono accessibili. 3. Leggere gli ostacoli con Street View. 4. Salvare un luogo. | Settimanale, per luoghi nuovi | Primo percorso proprio in ≤ 2 min (T2); sa dire se l'ascensore risulta funzionante |
| **Franco, 72**, bastone, vista ridotta | Tablet o telefono, testo ingrandito, movimento ridotto | 1. Calcolare un percorso corto alla sua velocità. 2. Leggere le tappe come elenco. 3. Trovare panchine e bagni lungo il percorso. | Occasionale, con aiuto la prima volta | Completa senza mappa, solo dall'elenco; non si perde nel percorso guidato |
| **Sara, 45**, caregiver | Computer a casa per pianificare, telefono fuori | 1. Calcolare da preferiti ("Casa", "Scuola"). 2. Rifare lo stesso percorso con parametri di un'altra persona. 3. Stampare o salvare in PDF (S6). | Più volte a settimana | Secondo calcolo con altri parametri senza riscrivere gli indirizzi (M15) |
| **Luca, 23**, studente (come la docente) | Computer o telefono, arriva da link, presentazione o QR | 1. Capire cos'è. 2. Aprire un esempio reale senza account. 3. Eventualmente registrarsi. | Una o due visite | Demo reale aperta in ≤ 30 s dalla copertina (T1); risponde giusto al test dei 5 secondi (O1) |

Parole che le persone usano [ASSUNZIONE, da raccogliere nei test]: "arrivare", "metro",
"ascensore rotto", "gradino", "scivolo", "marciapiede", "andare piano", "fermata". Nessuna usa
"routing", "query", "segmento", "geocoding".

---

## 2. Architettura dell'informazione

### 2.1 Mappa del sito
Coerente con `tipologia.md`. Gli indirizzi (URL) si decidono in fase 4.

```
OpenAccessMap
├── Copertina ............................... pubblico
├── Esempi reali (6) ........................ pubblico → Risultato (modalità esempio)
├── Accedi .................................. pubblico
├── Registrati .............................. pubblico → Benvenuto (percorso guidato, ≤ 4 passi)
├── Pianifica (home dell'app) ............... privato → Calcolo (stato) → Risultato
├── Risultato del percorso .................. privato o esempio
├── Il progetto ............................. pubblico
├── Accessibilità (dichiarazione + "Riduci effetti") pubblico
├── Privacy e crediti ....................... pubblico
└── Stati di sistema: Pagina non trovata · Servizio non disponibile · Sessione scaduta
```

**Account** (voce della navigazione app): non è una pagina della mappa approvata. Proposta
[ASSUNZIONE]: un pannello con username, "Preferenze di questo dispositivo" (rifai il percorso
guidato, profili S5, "Cancella i dati salvati in questo dispositivo") ed "Esci". Da confermare.

### 2.2 Navigazione
- **Pubblica** (5 voci, da `tipologia.md`): Il progetto · Esempi · Accessibilità · Accedi ·
  pulsante "Calcola un percorso".
- **App** (5 voci): Pianifica · Esempi · Accessibilità · Account (mostra lo username) · Esci.
  "Esci" è raggiungibile da ogni pagina dell'app (M9).
- **Su ogni pagina**: primo elemento a fuoco "Salta al contenuto"; interruttore "Riduci effetti"
  nella navigazione (non solo nella pagina Accessibilità).
- **Piè di pagina**: Accessibilità · Privacy e crediti · Il progetto · Codice su GitHub ·
  "© OpenStreetMap contributors".
- **Su telefono** [ASSUNZIONE]: le voci si raccolgono in un menu con pulsante "Menu"; "Calcola
  un percorso" resta fuori dal menu.
- **Regola dei tre clic**: copertina → Esempi → un esempio = 2 clic (M8). Pianifica è la pagina
  d'arrivo dopo l'accesso: calcolo = 0 clic di navigazione.

### 2.3 Gerarchia dei contenuti per pagina
Ordine = ordine di lettura e di focus.

| Pagina | Contenuti in ordine |
|---|---|
| **Copertina** | 1. Nome + frase del brief + due azioni "Calcola un percorso" e "Guarda un esempio reale" (visibili senza scorrere, anche senza 3D: M1). 2. Link "Salta l'introduzione". 3. Scena in 4 capitoli (§5). 4. Tre promesse: sui tratti a piedi il percorso prova ad aggirare gli ostacoli e mostra quelli che restano; mezzi e fermate non accessibili vengono evitati nel calcolo; orari e durata sulla tua velocità. 5. Da dove vengono i dati: OpenStreetMap, ATM, OpenTripPlanner, OpenRouteService. 6. Esempi reali in evidenza (accesso diretto ai 6). 7. Il progetto in breve → Il progetto. 8. Piè di pagina. |
| **Esempi reali** | 1. Titolo + una riga: "Percorsi reali calcolati ora dal sistema, senza account." 2. Sei schede (§2.4). 3. Invito: "Vuoi usare i tuoi indirizzi? Crea un account". |
| **Accedi** | 1. Titolo. 2. Username, password, "Accedi". 3. "Non hai un account? Registrati". 4. "Senza account puoi guardare un esempio reale". |
| **Registrati** | 1. Titolo + cosa si ottiene (preferiti salvati nell'account). 2. Username, email, password. 3. Tipo di difficoltà (facoltativo, spiegato). 4. "Crea account". 5. Link informativa privacy. 6. "Hai già un account? Accedi". |
| **Benvenuto** | Percorso guidato (§6). |
| **Pianifica** | 0. Se non vuote: ultime ricerche (S3) in forma compatta in cima, per ripartire in un tocco. 1. Profilo attivo (S5) se esiste. 2. Partenza. 3. Arrivo (ognuno: indirizzo o preferito, salva come preferito). 4. Anteprima mappa con i due indirizzi in testo (M14). 5. Come ti muovi: sedia a rotelle, senza mezzi pubblici, velocità. 6. "Calcola il percorso". 7. Preferiti (elenco). |
| **Calcolo** (stato) | Stato di attesa sopra il modulo, che resta visibile e non modificabile; dopo 15 s messaggio e "Annulla" (§7.5). |
| **Risultato** | 1. Riassunto: da → a, durata totale, ora di arrivo [FASE 4: calcolabile da `resultData`]. 2. Avvisi: ostacoli che restano sul percorso e, finché il bug n. 6 del backend non è corretto, la nota "Stato degli ascensori non disponibile: le fermate non accessibili sono comunque evitate nel calcolo". 3. Riepilogo parametri + "Modifica ricerca" (M15). 4. Mappa 2D ⇄ 3D, fondo mappa (M5, M16, S1). 5. Tappe (M6). 6. Ostacoli, facilitatori, servizi, stazioni (M7). 7. Stampa (S6). In modalità esempio: banner "Esempio reale con parametri fissi" e "Prova con i tuoi indirizzi" al posto di "Modifica ricerca". |
| **Il progetto** | Cosa fa e cosa non fa, da dove vengono i dati e ogni quanto si aggiornano (stato ascensori: ogni ora in produzione con lo scheduler del team; l'interfaccia non riceve l'ora dell'ultimo aggiornamento, vedi `backend.md`), team e Politecnico, limiti noti (solo Milano, un solo itinerario, dati OSM incompleti). |
| **Accessibilità** | Interruttore "Riduci effetti", dichiarazione di accessibilità, limiti noti (es. mappa folium se si usa il ripiego), contatto. |
| **Privacy e crediti** | Dati raccolti (username, email, password; tipo di difficoltà facoltativo, che è un **dato relativo alla salute**, categoria particolare GDPR, raccolto solo con consenso esplicito e dedicato), finalità, a chi scrivere per rettifica o cancellazione (oggi non possibili dall'interfaccia), dati nel dispositivo e come cancellarli, solo cookie di sessione, crediti e licenze. |

### 2.4 I sei esempi reali
Dati dai parametri di `/debug-route` [VERIFICATO in `app/main.py`]. Tutti con sedia a rotelle =
sì. Regola (`docs/memoria/esempi-reali.md`): l'esito cambia con l'ora, quindi i nomi dicono
**partenza, arrivo e parametri**, mai l'esito ("con ostacoli", "con i mezzi").

| path_id | Nome | Mezzi pubblici | Velocità mostrata |
|---|---|---|---|
| 1 | Da Centrale a Lima · mezzi ammessi · 5 km/h | ammessi | 5 km/h |
| 2 | Da Centrale a Lima · mezzi ammessi · 1 km/h | ammessi | 1 km/h |
| 3 | Breve tragitto tra Duomo e Cordusio · senza mezzi · 5 km/h | no | 5 km/h |
| 4 | Da Brera/Cairoli al Duomo · mezzi ammessi · 5 km/h | ammessi | 5 km/h |
| 5 | Da piazzale Baracca all'Ortomercato · mezzi ammessi · 5 km/h | ammessi | 5 km/h |
| 6 | Da piazzale Baracca all'Ortomercato · senza mezzi · 5 km/h | no | 5 km/h |

Toponimi dei punti 3 e 4 ricavati dalle coordinate nel codice; da ricontrollare su mappa in
fase 4. La velocità si mostra dai valori di questa tabella, non da quella che il backend
restituisce (bug noto: m/s mostrati come km/h).

---

## 3. Modalità di ogni pagina e successo

| Pagina | Modalità | Perché | Successo su questa pagina |
|---|---|---|---|
| Copertina | Esperienza → Persuadere | Deve far capire e ricordare il prodotto (M13), poi portare a un'azione | Entro 5 s il visitatore sa dire cos'è e cosa cliccherebbe (O1); clic su una delle due azioni |
| Esempi reali | Persuadere / Operare | Mostra il valore con dati veri, senza costo d'ingresso | Un esempio aperto; T1 ≤ 30 s dalla copertina |
| Accedi | Operare | Compito breve, nessuna distrazione | Accesso riuscito al primo tentativo; in errore lo username resta |
| Registrati | Operare | Compito con dati personali e sanitari facoltativi | Account creato senza perdere dati; nessun abbandono per errori di validazione |
| Benvenuto | Operare | Configura una volta | Arrivo su Pianifica con parametri precompilati; "Salta" usato senza blocchi |
| Pianifica | Operare | Compito centrale | Partenza e arrivo validi + parametri → calcolo avviato |
| Calcolo | Operare | Attesa con controllo | L'utente non pensa che si sia bloccato (M4); può annullare |
| Risultato | Operare (con lettura) | Decidere se e come partire | L'utente sa dire per dove passa, quali stazioni sono accessibili, quali ostacoli incontra |
| Il progetto | Leggere | Credibilità, valutazione | Si trova metodo, fonti, limiti |
| Accessibilità | Leggere / Operare | Dichiarazione + comando | "Riduci effetti" trovato e usato; contatto trovato |
| Privacy e crediti | Leggere | Obbligo e fiducia | Si capisce quali dati vanno dove |
| Account | Operare | Pochi dati, azioni di servizio | Trova Esci e "Cancella i dati di questo dispositivo" |
| Stati di sistema | Operare | Uscire da un vicolo cieco | Un'azione chiara per proseguire |

Regola di movimento (dal brief): pieno solo nella copertina; nelle pagine Operare solo movimento
funzionale (comparsa di stati, inquadratura della mappa); con movimento ridotto tutto statico.

---

## 4. Percorsi principali

### 4.1 Primo accesso, registrazione e percorso guidato (scenari A e C)

```mermaid
flowchart TD
    A["Copertina"] --> B{"Quale azione?"}
    B -->|"Calcola un percorso"| C{"Sessione attiva?"}
    B -->|"Guarda un esempio reale"| DEMO["Percorso 4.3"]
    C -->|sì| P["Pianifica"]
    C -->|no| D["Accedi: una riga spiega che serve un account, con link a un esempio"]
    D -->|"Accedi"| DL{"Risposta"}
    DL -->|"credenziali errate"| DLE["Username o password non corretti, username conservato"] --> D
    DL -->|"backend non raggiungibile"| DLN["Accesso non disponibile ora, link a un esempio"] --> D
    DL -->|ok| P
    D -->|"Registrati"| R["Registrati: username, email, password, tipo di difficoltà facoltativo"]
    D -->|"Guarda un esempio"| DEMO
    R --> V{"Validazione nel browser"}
    V -->|"campi non validi"| VE["Errore accanto al campo + riepilogo in cima, dati conservati"] --> R
    V -->|ok| S["Invio a /signup"]
    S --> S2{"Risposta"}
    S2 -->|"Username già esistente / Email già esistente"| SE["Errore accanto al campo, altri dati conservati"] --> R
    S2 -->|"backend non raggiungibile"| SN["Registrazione non disponibile ora, dati conservati, link a un esempio"] --> R
    S2 -->|"302 a /login: creato"| L["Accesso automatico con le stesse credenziali"]
    L -->|"fallisce"| LE["Account creato. Accedi con i tuoi dati: username già scritto"] --> D
    L -->|ok| W["Benvenuto: percorso guidato"]
    W -->|"Salta, da qualunque passo"| P0["Pianifica con valori predefiniti"]
    W -->|"completa"| P1["Pianifica con i parametri scelti"]
```

Nota: il backend dopo la registrazione rimanda a `/login` senza accesso automatico
[VERIFICATO]. L'accesso automatico è un'azione del frontend con le credenziali appena scritte
(M9: "entro senza riscrivere i dati") [FASE 4].

### 4.2 Pianifica, calcolo, risultato (scenari A e D)

```mermaid
flowchart TD
    P["Pianifica"] --> O["Partenza: indirizzo o preferito"]
    O --> D["Arrivo: indirizzo o preferito"]
    D --> PR["Anteprima: due punti e indirizzi in testo"]
    PR --> K{"Salva come preferito spuntato?"}
    K -->|sì| KN{"Nome già usato?"}
    KN -->|sì| KNE["Errore prima dell'invio: scegli un altro nome"] --> K
    KN -->|no| KA["Avviso: resterà nei preferiti, per ora non si può eliminare"] --> M
    K -->|no| M["Come ti muovi: sedia a rotelle, senza mezzi, velocità"]
    M --> G["Calcola il percorso"]
    G --> SV["Il modulo viene copiato nel dispositivo per questa sessione"]
    SV --> W["Attesa: annunciata dopo 400 ms"]
    W --> T{"Passati 15 s?"}
    T -->|sì| TA["Può volerci di più + Annulla"]
    TA -->|"Annulla"| AN["Calcolo annullato, modulo compilato, preferiti riletti"] --> P
    T -->|"risposta"| RES{"Esito"}
    TA -->|"risposta"| RES
    RES -->|"risultato"| OK["Risultato"]
    RES -->|"302 a /login"| SS["Sessione scaduta: accedi di nuovo"]
    SS --> SL["Accedi"] -->|ok| SR["Pianifica con modulo ripristinato + Calcola di nuovo"] --> G
    RES -->|"errore classificato §8"| ER["Messaggio con cosa fare, modulo compilato, preferiti riletti"] --> P
    RES -->|"connessione chiusa o nessuna risposta"| EN["Servizio non disponibile, riprova, modulo compilato"] --> P
    OK --> MR["Modifica ricerca"] --> P
    OK --> ST["Stampa"]
```

Comportamenti obbligati da fatti del backend [VERIFICATO]:
- I preferiti spuntati si salvano **prima** del calcolo. Dopo un errore o un annullamento il
  preferito può esistere già: il frontend rilegge i preferiti e, se il nome c'è, toglie la
  casella "Salva come preferito" e scrive "«Duomo» è stato salvato nei preferiti" (§7.2).
  Altrimenti il secondo invio produce "Label già esistente".
- "Annulla" interrompe l'attesa nel browser, non il calcolo nel server. Testo onesto: "Calcolo
  annullato." (non "fermato").
- Sessione scaduta: `POST /dashboard` risponde 302 a `/login` e i preferiti **non** vengono
  salvati (il controllo di sessione precede il salvataggio). Il ripristino usa la copia locale.
- Il backend aspetta OTP fino a 3 minuti (controllo ogni 10 s) e poi chiude il processo con
  `sys.exit(1)`: nessun messaggio. Per questo "Annulla" dopo 15 s è essenziale.

### 4.3 Esempio senza account (scenario B, backend spento)

```mermaid
flowchart TD
    A["Copertina o pagina Esempi"] --> B["Sceglie uno dei 6 esempi"]
    B --> C["Attesa annunciata, dopo 15 s Annulla"]
    C --> D{"Esito"}
    D -->|"risultato"| R["Risultato in modalità esempio: parametri di questo esempio mostrati"]
    R --> R2["Prova con i tuoi indirizzi"] --> REG["Registrati o Accedi"]
    R --> R3["Altro esempio"] --> B
    D -->|"connessione rifiutata o chiusa"| X["Demo non disponibile in questo momento"]
    D -->|"risposta senza risultato: pagina di accesso con errore"| X
    C -->|"Annulla"| Y["Torna all'elenco degli esempi"]
    X --> X2["La copertina resta navigabile, capitoli e immagini statiche spiegano il prodotto"]
```

Fatti [VERIFICATO]: in errore `/debug-route` risponde con la pagina di accesso e il flash
"Errore nel rendering della mappa: ..." con stato 200, non con un codice d'errore. L'adattatore
riconosce l'esito dalla presenza del risultato, non dal codice HTTP [FASE 4].

### 4.4 Utente abituale con preferiti e profili (scenario D, S3, S5)

```mermaid
flowchart TD
    A["Accedi"] --> P["Pianifica"]
    P --> Q{"Da dove riparte?"}
    Q -->|"Ultima ricerca di questo dispositivo"| UQ{"Ce ne sono?"}
    UQ -->|no| U0["Stato vuoto: qui troverai le ultime 5 ricerche"] --> MAN
    UQ -->|sì| U["Modulo compilato con quei punti e parametri"]
    Q -->|"Preferiti"| F{"Ha preferiti?"}
    F -->|no| F0["Stato vuoto: spiega come salvarne uno durante una ricerca"] --> MAN["Cerca un indirizzo"]
    F -->|sì| F1["Sceglie Casa come partenza e Scuola come arrivo"]
    U --> PRO
    F1 --> PRO{"Profili in questo dispositivo?"}
    MAN --> PRO
    PRO -->|"nessuno"| PM["Imposta i parametri a mano"]
    PRO -->|"sì"| PS["Sceglie il profilo Marco: parametri compilati"]
    PM --> C["Calcola il percorso"]
    PS --> C
    C --> R["Risultato"]
    R --> M["Modifica ricerca: stessi punti"]
    M --> PS2["Sceglie il profilo Mamma o cambia i parametri"] --> C
    C -->|"errore"| E["Messaggio §8, modulo e profilo restano"] --> P
```

Casi da gestire:
- Profili e ultime ricerche sono **in questo dispositivo**: su un altro computer non ci sono.
  Lo stato vuoto lo dice ("I profili si salvano in questo dispositivo, non nell'account").
- Profili: massimo 3 (S5); il quarto è disabilitato con il motivo scritto.
- Preferito con messaggio "Preferito FROM/TO non valido." [VERIFICATO]: accade se l'id non è tra
  i preferiti dell'utente; con l'interfaccia normale non dovrebbe succedere. Messaggio in §8.

---

## 5. Copertina: la scena in 4 capitoli

Principi:
- Le due azioni e la frase del brief sono nel primo schermo, **prima** della scena, leggibili
  senza 3D (M1). Chi non vuole la scena non deve scorrerla (scenario A).
- La scena segue lo scorrimento nativo: niente scorrimento forzato o bloccato, niente scroll
  "agganciato" ai capitoli.
- Ogni capitolo è una sezione con un titolo vero (h2) e un testo di 1-2 frasi: lettore di schermo
  e motori leggono il racconto anche senza la scena.
- La scena mostra luoghi e dati reali quando li ha (partenza e arrivo di un esempio reale, i
  numeri di `progetto.md`); tappe, linee o durate di un esempio compaiono solo **datate** ("calcolato il … alle …"), come nel cartiglio approvato il 2026-11-30; dove servono dati che oggi non escono strutturati dal backend, è una scena
  illustrativa dichiarata, senza percorsi o numeri inventati [FASE 4].
- L'omino: figura semplice; se è in carrozzina o a piedi si decide in fase 5 con la persona.

| # | Titolo testuale (proposta) | Messaggio | Cosa fa l'omino | Interazione | Versione statica equivalente |
|---|---|---|---|---|---|
| 1 | **Il problema lo scopri sul posto** | Un gradino senza scivolo o un ascensore della metro fermo si scoprono quando ci sei davanti. | Avanza su un marciapiede e si ferma davanti a un bordo senza scivolo; più avanti, l'ascensore di una stazione è spento. | Solo scorrimento. | Immagine fissa dell'omino fermo davanti al bordo + stesso titolo e testo. |
| 2 | **Scegli dove vai e come ti muovi** | Partenza, arrivo, sedia a rotelle sì o no, mezzi pubblici sì o no, la tua velocità da 0,5 a 10 km/h. | Due spilli compaiono sulla città (partenza e arrivo); l'omino imposta il passo. | [ASSUNZIONE, facoltativa] due pulsanti "In sedia a rotelle" / "A piedi" cambiano l'omino; la scena non dipende da essi. | Immagine con i due punti e i tre parametri scritti in chiaro. |
| 3 | **Gli ostacoli, prima di partire** | Sui tratti a piedi il percorso prova ad aggirare gli ostacoli mappati in OpenStreetMap e ti mostra quelli che restano; mezzi e fermate non accessibili vengono evitati nel calcolo. | La città si separa in strati (strade, mezzi, ostacoli, facilitatori, servizi); il percorso si disegna e devia attorno a un ostacolo; un ostacolo che resta viene mostrato con la sua scheda. | Solo scorrimento. Le etichette degli strati sono testo vero, non disegnato nel 3D. | Immagine degli strati separati, con le etichette come testo. |
| 4 | **Arrivi, sui tuoi tempi** | Orari e durata calcolati alla tua velocità. Prova con un esempio reale o con i tuoi indirizzi. | Arriva a destinazione. | Punto d'uscita: le due azioni ripetute ("Calcola un percorso", "Guarda un esempio reale"). | Immagine dell'arrivo + le due azioni. |

Come si salta la scena:
- "Salta l'introduzione" subito dopo le azioni iniziali: porta il focus alla sezione "Tre
  promesse".
- Le azioni sono anche nella navigazione (pulsante "Calcola un percorso") e alla fine del
  capitolo 4.
- Con `prefers-reduced-motion`, interruttore "Riduci effetti", WebGL assente o scena non ancora
  caricata: si vedono i 4 capitoli statici (M13). Il passaggio dalla versione statica a quella 3D
  non sposta il contenuto (CLS ≤ 0,1).
- Nessun suono. Nessuna animazione che lampeggia più di 3 volte al secondo.

---

## 6. Percorso guidato (Benvenuto)

Dove si salvano i dati:
- Il **tipo di difficoltà** si sceglie nel modulo di registrazione e finisce in
  `mobility_problem` [VERIFICATO: unico momento possibile, il backend non lo aggiorna dopo].
- Sedia a rotelle, mezzi, velocità e "riduci effetti" si salvano **in questo dispositivo** e
  precompilano Pianifica (M10). Il backend non salva preferenze [VERIFICATO].

Struttura comune: indicatore "Passo N di 4" in testo; "Indietro", "Avanti" e "Salta" sempre
presenti e raggiungibili da tastiera; il focus va al titolo del passo a ogni cambio; nessun
tempo limite. "Salta" porta a Pianifica con i valori predefiniti del backend.

| Passo | Domanda | Controllo | Valore predefinito | Testo d'aiuto |
|---|---|---|---|---|
| 1 | **Ti sposti in sedia a rotelle?** | Due scelte: "Sì" / "No" | Sì (predefinito del backend) | "Con «Sì» evitiamo mezzi e fermate non accessibili e ti mostriamo gli ostacoli lungo i tratti a piedi." |
| 2 | **Vuoi usare i mezzi pubblici?** | Due scelte: "Sì, anche i mezzi" / "No, solo senza mezzi" | Sì (cioè `on_foot` = no) | "Senza mezzi il percorso è tutto a piedi o in carrozzina." |
| 3 | **A che velocità ti muovi?** | Regolatore 0,5-10 km/h, passi 0,5, con pulsanti − e + (§7.3) | 5 km/h (predefinito del backend) | "Serve a calcolare orari e durata. Se non la conosci, lascia 5 km/h: puoi cambiarla a ogni ricerca." |
| 4 | **Ecco le tue impostazioni** | Riepilogo dei tre valori con "Modifica" per ognuno; interruttore "Riduci effetti" | Riduci effetti = come il sistema | "Sono salvate in questo dispositivo. Su un altro dispositivo le ritroverai da impostare." Pulsante finale: "Pianifica un percorso". |

Nota: il passo 2 pone in positivo ("usare i mezzi") la domanda che il backend chiama `on_foot`;
la traduzione la fa l'adattatore. Se la persona sceglie "Nessuna" alla registrazione,
il passo 1 resta comunque su "Sì" [ASSUNZIONE: domanda aperta n. 3].

---

## 7. Componenti interattivi e stati

Regole comuni a tutti i componenti:
- Bersagli ≥ 44×44 px su telefono (M12); focus sempre visibile e mai coperto da elementi fissi
  (WCAG 2.2, 2.4.11).
- Ogni controllo ha un'etichetta visibile, non solo un segnaposto.
- Movimento ridotto: nessuna transizione oltre il cambio di stato; nessun volo della mappa.
- "Disabilitato" spiega sempre il motivo in testo vicino al controllo; mai un pulsante grigio
  muto.
- Annunci: `role="status"` (cortese) per attese e conferme; `role="alert"` solo per errori che
  bloccano il compito.

### 7.1 Ricerca indirizzo (Partenza, Arrivo)
Fonte: `GET /api/geocode?q=` → max 5 risultati in Italia `{label, lat, lon}`; 500 su errori di
Nominatim [VERIFICATO].

| Stato | Cosa vede l'utente | Cosa può fare |
|---|---|---|
| Vuoto | Campo con etichetta "Partenza" e esempio sotto: "Via e numero civico, es. Piazza Leonardo da Vinci 32". Pulsante "Cerca". | Scrivere; scegliere un preferito |
| Scrittura | Nessuna ricerca automatica (policy Nominatim). Sotto 3 caratteri "Cerca" è disabilitato con "Scrivi almeno 3 caratteri". | Invio o "Cerca" |
| Caricamento | "Cerco…" vicino al campo; "Cerca" disabilitato per evitare richieste ravvicinate (≤ 1 al secondo) | Attendere |
| Ritento | Due nuovi tentativi automatici sul 500, distanziati di almeno 1 s (policy Nominatim), con "Cerco…" ancora visibile | — |
| Risultati | Elenco di massimo 5 suggerimenti; annuncio "4 indirizzi trovati". Quelli fuori dall'area di Milano hanno l'etichetta "fuori area" e non si possono scegliere. | Frecce su/giù, Invio per scegliere, Esc per chiudere e tornare al campo |
| Tutti fuori area | "Gli indirizzi trovati sono fuori dall'area di Milano. OpenAccessMap calcola percorsi solo a Milano." | Riscrivere |
| Nessun risultato | "Nessun indirizzo trovato. Prova con via e numero civico, es. «Piazza Leonardo da Vinci 32»" | Riscrivere |
| Errore | Dopo 2 ritenti: "Ricerca non disponibile, riprova tra poco" | "Riprova"; usare un preferito |
| Scelto | Conferma in testo: "Partenza: Piazza Leonardo da Vinci 32, Milano" (indirizzo abbreviato, completo nel dettaglio); punto sull'anteprima | "Cambia" riapre il campo con il testo |
| Disabilitato | Durante il calcolo: modulo in sola lettura | Annulla (dopo 15 s) |

Tastiera e lettore di schermo: schema combobox ARIA con elenco che si apre solo dopo la
ricerca; il focus resta nel campo; `aria-activedescendant` sull'opzione attiva; le opzioni fuori
area hanno `aria-disabled="true"` e "fuori area" nel nome accessibile.

Area di Milano: il confine usato per "fuori area" non è definito nei documenti [ASSUNZIONE: si
ricava in fase 4 dall'estensione dei dati OSM/GTFS del backend]. Domanda aperta n. 1.

### 7.2 Selettore preferiti e "Salva come preferito"
Fonte: preferiti letti con la pagina `/dashboard`; creazione solo durante un calcolo; nessuna
modifica o eliminazione; nome unico per utente [VERIFICATO: vincolo `UNIQUE (user_id, label)`].

| Stato | Comportamento |
|---|---|
| Vuoto (0 preferiti) | "Non hai ancora preferiti. Cerca un indirizzo e spunta «Salva come preferito» prima di calcolare." |
| Elenco | Scelta tra preferiti per nome (gruppo di opzioni o elenco); il preferito scelto compare sull'anteprima |
| Caricamento | Fanno parte della pagina: nessuno stato separato [FASE 4: dipende da come l'adattatore li legge] |
| Salva: nome | Campo "Nome del preferito" appare solo con la casella spuntata; obbligatorio |
| Nome duplicato | Verifica prima dell'invio: "Hai già un preferito chiamato «Casa». Scegli un altro nome." Nomi uguali a meno di maiuscole: avviso non bloccante "Esiste già «casa»" [ASSUNZIONE: lo schema distingue maiuscole e minuscole] |
| Avviso | Sotto la casella, sempre visibile quando spuntata: "Resterà nei preferiti: per ora non si può eliminare." |
| Salvato | Dopo un errore o un annullamento il frontend non sa se il server ha salvato (la richiesta può non essere arrivata, o il nome era duplicato). Rilegge i preferiti (`GET /dashboard`): solo se il nome è nell'elenco mostra "«Duomo» è stato salvato nei preferiti." e toglie la casella; altrimenti la lascia spuntata. |
| Disabilitato | In modalità esempio non esiste; con un preferito come origine la casella non c'è |

Tastiera: casella e campo nome in ordine naturale; l'avviso è collegato con `aria-describedby`.

### 7.3 Parametri: come ti muovi

| Controllo | Valori | Predefinito | Comportamento |
|---|---|---|---|
| "Ti sposti in sedia a rotelle?" | Sì / No | Valore salvato nel dispositivo, altrimenti Sì | Due pulsanti radio, non una casella con domanda negativa |
| "Mezzi pubblici" | "Usa anche i mezzi" / "Senza mezzi pubblici" | Usa anche i mezzi | Sostituisce "Non voi prendere mezzi di trasporto pubblici?" |
| "Velocità" | 0,5-10 km/h, passi 0,5 | Valore salvato, altrimenti 5 | Regolatore con pulsanti − e + accanto (alternativa al trascinamento, WCAG 2.5.7); valore sempre scritto "3,5 km/h" con virgola; frecce ±0,5, Home/Fine = 0,5 e 10; `aria-valuetext="3,5 chilometri orari"` |

Stati: focus visibile su ogni controllo; agli estremi i pulsanti − o + sono disabilitati;
durante il calcolo sola lettura. Profili (S5): selettore "Profilo" sopra i parametri, "Salva
questi parametri come profilo", massimo 3; scegliere un profilo compila i tre valori e lo annuncia.

### 7.4 Anteprima mappa (M14)

| Stato | Cosa vede l'utente |
|---|---|
| Vuoto | Mappa di Milano non interattiva con testo "Scegli partenza e arrivo per vederli qui." |
| Un punto | Il punto e il suo indirizzo in testo accanto |
| Due punti | Entrambi i punti inquadrati; legenda testuale "P = Partenza: …, A = Arrivo: …" |
| Errore tile | Le mappe di fondo non caricano: restano i due indirizzi in testo; "Mappa non disponibile, gli indirizzi scelti sono scritti qui sopra." |
| Movimento ridotto | Cambio d'inquadratura istantaneo |

Tastiera: la mappa non è una trappola di focus; è facoltativa (i dati sono già in testo);
pulsanti zoom etichettati in italiano; "© OpenStreetMap contributors" visibile.

### 7.5 Pulsante "Calcola il percorso" e attesa (M4)
Fatti: 3-6 s osservati; fino a 3 minuti se OTP non è pronto, poi chiusura senza messaggio
[VERIFICATO].

| Stato | Cosa vede l'utente | Annuncio |
|---|---|---|
| Disabilitato | "Calcola il percorso" non attivo + motivo: "Manca l'arrivo" (o "Manca la partenza") | — |
| Pronto | Pulsante attivo | — |
| Invio, 0-400 ms | Nessun cambiamento visibile oltre il pulsante premuto (evita lampi) | — |
| Attesa, > 400 ms | "Calcolo il percorso…" con indicatore; modulo in sola lettura e visibile | "Calcolo il percorso, attendi." |
| Attesa, > 15 s | "Ci vuole più del solito: il servizio dei mezzi potrebbe essere in avvio. Puoi aspettare o annullare." + "Annulla" | Annunciato una volta |
| Annullato | "Calcolo annullato. I dati sono ancora nel modulo." | Cortese |
| Successo | Si apre il Risultato; focus sul titolo del risultato | "Percorso pronto." |
| Errore | Messaggio §8 sopra il modulo, focus sul messaggio; modulo compilato | `alert` |

Nessuna barra di avanzamento percentuale: il backend non fornisce avanzamento [VERIFICATO];
una percentuale sarebbe inventata.

### 7.6 Mappa del risultato 2D/3D e fondo mappa (M5, M16, S1, S2)

| Elemento | Comportamento |
|---|---|
| Vista 2D | Predefinita. Percorso intero inquadrato; tratti a piedi e mezzi distinti per forma (tratto pieno/tratteggiato o spessore) oltre che per colore; partenza e arrivo marcati con lettera, non solo colore |
| Vista 3D | Scelta "2D / 3D" (gruppo di due pulsanti). Disabilitata con motivo se manca WebGL ("Vista 3D non disponibile su questo dispositivo") o se l'adattatore non fornisce la geometria [FASE 4]. Con movimento ridotto: nessuna rotazione automatica né volo; la camera si muove solo con i comandi |
| Comandi 3D | Pulsanti visibili per ruotare, inclinare, zoom e "Torna alla vista iniziale"; ogni gesto (trascinare, pizzicare) ha un pulsante equivalente |
| Fondo mappa | "Stradale / Satellite", gruppo di due pulsanti fuori dalla mappa, raggiungibile da tastiera (M16); attribuzioni OSM ed Esri visibili |
| Caricamento | Area mappa con dimensione fissa (niente salti) e "Carico la mappa…"; tappe e ostacoli sono già leggibili sotto |
| Errore | "La mappa non si è caricata. Tappe, ostacoli e stazioni sono elencati qui sotto." + "Riprova" |
| Ripiego folium | Iframe con titolo "Mappa del percorso"; avviso che gli elementi della mappa sono anche in elenco [FASE 4] |
| Tappa selezionata (S2) | La mappa inquadra la tappa; con movimento ridotto salto istantaneo |

Tastiera e lettore di schermo: prima della mappa un link "Salta la mappa, vai alle tappe"; la
mappa ha un nome accessibile ("Mappa del percorso da … a …"); nessuna informazione esiste solo
nella mappa o solo nel 3D.

### 7.7 Elenco tappe (M6)
Fonte: `resultData[]` con `mode`, `distance` (m), `start_name`, `end_name`, `start_time`,
`end_time`, `duration` (s), `line_name` [VERIFICATO].

- Elenco ordinato nello stesso ordine del viaggio; ogni tappa: tipo in parole ("In carrozzina" o
  "A piedi" secondo il parametro sedia a rotelle; "Autobus", "Tram", "Metropolitana", "Treno"),
  linea, da → a, orario "16:35-16:52", durata in minuti arrotondati ("17 min", non "17:12 min"),
  distanza per i tratti senza mezzi ("850 m", "1,2 km").
- "Origin" e "Destination" del backend diventano "Partenza" e "Arrivo".
- Un tipo di mezzo non riconosciuto si mostra con il valore grezzo [ASSUNZIONE] invece di una
  tappa senza etichetta.
- Ogni tappa è selezionabile (S2) con pulsante "Mostra sulla mappa".
- Vuoto: non può capitare con un risultato valido; se `resultData` è vuoto: "Il percorso non ha
  tappe da mostrare." [ASSUNZIONE].

### 7.8 Ostacoli, facilitatori, servizi e stazioni (M7)
Fonte: estratta dal ponte (ADR-002) [VERIFICATO con spike]. **Stato delle stazioni**: oggi il backend etichetta ogni fermata come accessibile per un bug (`docs/memoria/richieste-al-backend.md` n. 6): finché non è corretto si mostra "Stato dell'ascensore non disponibile" e si spiega che le fermate non accessibili sono comunque evitate nel calcolo.

- Gruppi con titolo e numero: "Stazioni (2)", "Ostacoli (5)", "Facilitatori (3)", "Servizi
  lungo il percorso (4)".
- Fermate di salita e discesa prima di tutto: "Sali a …", "Scendi a …" con la nota "Stato
  dell'ascensore non disponibile" (finché il bug n. 6 non è corretto). Quando il backend fornirà
  uno stato affidabile: "accessibile" o "accessibilità non garantita", con la fonte (dati ATM).
- Ogni elemento: nome, categoria (es. "Bordo marciapiede"), descrizione, "Apri in Street View
  (nuova scheda)", "Mostra sulla mappa".
- Vuoto: "Nessun ostacolo segnalato lungo i tratti a piedi. I dati vengono da OpenStreetMap e
  possono essere incompleti."
- Dati non estraibili (ripiego): "Ostacoli e stazioni sono visibili solo sulla mappa, toccando i
  simboli." [FASE 4]
- Ostacoli evitati: non mostrati (non osservabili dal ponte, W6); si mostrano solo quelli presenti sul percorso finale.
- Filtro per categoria [ASSUNZIONE, utile a Franco per panchine e bagni]: gruppo di caselle,
  il conteggio si aggiorna e si annuncia.

### 7.9 Interruttore "Riduci effetti"
- Interruttore con stato a parole ("Riduci effetti: attivo"), nella navigazione e nella pagina
  Accessibilità; si salva nel dispositivo.
- Predefinito: segue `prefers-reduced-motion`. Se il sistema chiede movimento ridotto,
  l'interruttore parte attivo con il motivo "Attivo perché lo chiede il tuo dispositivo"; si può
  disattivare solo dalla pagina Accessibilità, con una conferma che avvisa del movimento
  [decisione delegata, `docs/decisioni.md`].
- Effetto immediato, senza ricaricare; annuncio "Effetti ridotti".

### 7.10 Moduli di accesso e registrazione
- Accedi: "Username", "Password" (`autocomplete` `username` e `current-password`), "Mostra
  password", incolla permesso (WCAG 2.2, 3.3.8).
- Registrati: "Username" (3-30 caratteri), "Email", "Password" (almeno 8 caratteri,
  `new-password`), "Tipo di difficoltà (facoltativo)": scelta singola tra Motoria, Visiva,
  Uditiva, Multiple, Altre, Nessuna (le sei voci di M10), più "Preferisco non indicarlo" come
  predefinito [ASSUNZIONE]. Cosa invia ciascuna scelta: domanda aperta n. 4.
  Testo sotto: "Facoltativo. È un dato sulla tua salute: lo salviamo solo se lo scegli. Oggi
  non cambia il calcolo del percorso e dopo la registrazione non si può modificare da qui."
  Se si sceglie un valore diverso da "Preferisco non indicarlo", compare una casella di consenso
  dedicata, non preselezionata, con link all'informativa; senza consenso il campo non si invia.
- Validazione quando si lascia un campo e all'invio, mai a ogni tasto. All'invio con errori:
  riepilogo in cima con link ai campi e focus sul riepilogo; errori anche accanto al campo.
- Stati del pulsante: pronto, invio ("Accesso in corso…" / "Creo l'account…", disabilitato),
  errore (dati conservati, password esclusa [ASSUNZIONE: prassi di sicurezza]), successo
  (navigazione).

### 7.11 Messaggi di sistema
| Tipo | Dove | Ruolo ARIA | Durata |
|---|---|---|---|
| Errore di campo | Sotto il campo | collegato con `aria-describedby` | Finché non si corregge |
| Errore di compito (calcolo, accesso) | Sopra il modulo | `alert`, focus sul messaggio | Finché non si riprova |
| Avviso (stato ascensore non disponibile, preferito non eliminabile) | Nel contesto | testo statico | Permanente |
| Conferma ("Logout effettuato", preferito salvato) | In cima al contenuto | `status` | Fino al cambio pagina; mai a scomparsa temporizzata |
| Stato di sistema (backend spento) | Pagina o riquadro | `status` | Finché vale |

Mai traceback, nomi di servizi interni o testo inglese nei messaggi per l'utente.

### 7.12 Quadro degli stati (tutti i componenti)
Sintesi verificabile delle sezioni 7.1-7.11. "n/a" = stato che non esiste, con il motivo.
Focus: per tutti, anello visibile non coperto da elementi fissi (regola comune).

| Componente | Vuoto | Caricamento | Successo | Errore | Disabilitato | Movimento ridotto | Tastiera / lettore di schermo |
|---|---|---|---|---|---|---|---|
| Ricerca indirizzo | Esempio di indirizzo sotto il campo | "Cerco…", 2 ritenti ≥ 1 s | ≤ 5 suggerimenti, conferma in testo | 0 risultati; tutti fuori area; "Ricerca non disponibile" | "Cerca" sotto 3 caratteri o durante il calcolo, con motivo | Elenco senza animazione d'apertura | Combobox: Invio cerca, frecce, Invio sceglie, Esc chiude; numero di risultati annunciato; "fuori area" nel nome |
| Preferiti | Spiega come crearne uno | n/a: arrivano con la pagina [FASE 4] | Preferito scelto e mostrato in anteprima | Nome duplicato prima dell'invio; "preferito non più disponibile" | Casella "Salva" assente con preferito come punto e in modalità esempio | Nessun effetto | Gruppo di opzioni con nome; avviso collegato con `aria-describedby` |
| Parametri e profili | Valori del dispositivo o predefiniti del backend | n/a: tutto locale | Profilo scelto annunciato | Profilo oltre il 3° bloccato con motivo | Sola lettura durante il calcolo; − e + agli estremi | Nessun effetto | Radio con frecce; regolatore con frecce ±0,5, Home/Fine; `aria-valuetext` in km/h |
| Anteprima mappa | "Scegli partenza e arrivo per vederli qui." | Area di dimensione fissa | Due punti inquadrati + legenda in testo | Tile non caricate: restano gli indirizzi in testo | n/a: non ha azioni obbligatorie | Inquadratura istantanea | Facoltativa, non trappola di focus; zoom con pulsanti etichettati |
| Calcola + attesa | n/a | > 400 ms "Calcolo il percorso…"; > 15 s "Annulla" | Risultato, focus sul titolo | Messaggi §8, focus sul messaggio | Senza partenza o arrivo, con motivo | Indicatore statico (testo, nessuna rotazione) | `status` per l'attesa, `alert` per l'errore; "Annulla" raggiungibile con Tab |
| Mappa risultato 2D/3D + fondo | n/a: esiste solo con un risultato | Area fissa + "Carico la mappa…" | Percorso inquadrato | "La mappa non si è caricata…" + "Riprova" | 3D senza WebGL o senza dati, con motivo | Nessun volo né rotazione automatica | "Salta la mappa"; nome accessibile; scelte 2D/3D e Stradale/Satellite come gruppi di pulsanti; comandi 3D a pulsanti |
| Elenco tappe | "Il percorso non ha tappe da mostrare." [ASSUNZIONE] | n/a: arriva con il risultato | Tappe in ordine di viaggio | n/a: se il risultato manca vale l'errore del calcolo | n/a | "Mostra sulla mappa" senza volo | Elenco ordinato; ogni tappa letta come frase (tipo, linea, da, a, orari, durata); pulsante "Mostra sulla mappa" |
| Ostacoli e stazioni | "Nessun ostacolo segnalato…" | n/a: arriva con il risultato [FASE 4] | Gruppi con conteggio | Dati non estraibili: testo di ripiego | Filtri senza elementi della categoria, con conteggio 0 | Nessun effetto | Gruppi con titolo (h3); link Street View con "(nuova scheda)"; conteggio aggiornato annunciato |
| Riduci effetti | n/a | n/a | "Effetti ridotti" annunciato | n/a: locale | Bloccato su attivo se lo chiede il sistema, con motivo [ASSUNZIONE] | È il comando stesso | `role="switch"` con stato letto; Spazio lo cambia |
| Accedi / Registrati | Campi vuoti con etichette | "Accesso in corso…" / "Creo l'account…" | Pianifica o Benvenuto | Errori accanto ai campi + riepilogo con link; dati conservati | Pulsante durante l'invio | Nessun effetto | `autocomplete` corretto; errori collegati ai campi; focus sul riepilogo all'invio |
| Percorso guidato | Valori predefiniti | n/a: locale | Pianifica precompilata | n/a: nessun invio al server | "Indietro" al passo 1 | Cambio di passo istantaneo | Focus sul titolo a ogni passo; "Passo N di 4" letto; "Salta" con Tab |
| Messaggi di sistema | n/a | n/a | Conferme `status` | Errori `alert` | n/a | Nessuna comparsa animata | Mai a scomparsa temporizzata |

---

## 8. Errori del backend → messaggio per l'utente

Testi del backend letti in `app/main.py`, `app/ORS_routing.py`, `app/router.py` [VERIFICATO].
Regola: per i flash con prefisso "Percorso troppo fuori da Milano: " si classifica dal testo
**dopo** il prefisso (il prefisso è applicato a ogni `RuntimeError`, non solo ai casi fuori area).

### 8.1 Calcolo (`POST /dashboard`)

| Testo del backend (inizio) | Messaggio per l'utente | Cosa fare (pulsanti) | Certezza |
|---|---|---|---|
| 302 a `/login` | "La sessione è scaduta. Accedi di nuovo: partenza, arrivo e impostazioni restano compilati." | Accedi | certa |
| "Seleziona un indirizzo valido per from" / "…to" | "Scegli la partenza tra i suggerimenti." / "Scegli l'arrivo tra i suggerimenti." | focus sul campo | certa (il frontend dovrebbe prevenirlo) |
| "Coordinate non valide per …" | Come la riga sopra | focus sul campo | certa |
| "Preferito FROM non valido." / "Preferito TO non valido." | "Il preferito scelto per la partenza non è più disponibile. Scegline un altro o cerca l'indirizzo." (arrivo: idem) | Ricarica preferiti | certa |
| "Label FROM già esistente tra i preferiti." / "Label TO …" | Non blocca: "Non ho salvato «Casa»: hai già un preferito con questo nome." | — | certa (il calcolo prosegue) |
| "Percorso troppo fuori da Milano: Impossibile calcolare questo percorso con OTP!" | "Non ho trovato un percorso con mezzi accessibili tra questi due punti. Controlla che siano entrambi a Milano, oppure prova «Senza mezzi pubblici»." | Modifica ricerca | **incerta**: può essere fuori area, nessun mezzo accessibile o orario senza servizio |
| "Percorso troppo fuori da Milano: ORS non ha trovato nessun percorso pedonale tra i due punti indicati." | "Non ho trovato un percorso a piedi o in carrozzina tra questi due punti. Prova a spostare la partenza o l'arrivo su una strada vicina." | Modifica ricerca | probabile |
| "Percorso troppo fuori da Milano: La richiesta a ORS è troppo grande…" | "Il percorso è troppo lungo o ha troppi ostacoli da aggirare. Prova con i mezzi pubblici o con una destinazione più vicina." | Modifica ricerca | certa |
| "Percorso troppo fuori da Milano: ⚠️ Attenzione: La variabile d'ambiente ORS_API_KEY…", "…Chiave API ORS non valida…", "…Accesso negato da ORS…" | "Il calcolo dei tratti a piedi non è disponibile per un problema del servizio, non dei tuoi dati. Riprova più tardi o guarda un esempio." | Riprova più tardi · Esempi | certa (configurazione del server) |
| "Percorso troppo fuori da Milano: Errore HTTP da ORS (…)" / "…Errore imprevisto durante la comunicazione con ORS…" | "Il servizio che calcola i tratti a piedi non risponde. Riprova tra qualche minuto." | Riprova | probabile (temporaneo, es. limiti di richieste) |
| "Percorso troppo fuori da Milano: Richiesta non valida inviata a ORS (400)…" | "Non riesco a calcolare questo percorso. Prova a cambiare leggermente partenza o arrivo." | Modifica ricerca | **incerta** |
| "OTP non è raggiungibile al momento." | "Il servizio dei mezzi pubblici non è disponibile. Riprova tra qualche minuto." | Riprova | certa (nel codice attuale il ramo è quasi irraggiungibile) |
| Nessuna risposta, connessione chiusa (es. `sys.exit` dopo 3 min), errore 5xx | "Il servizio non risponde. I tuoi dati sono ancora nel modulo: riprova tra qualche minuto." | Riprova | certa nel comportamento, causa non distinguibile |
| "Errore generico durante il routing: …" (con traceback) | "Non sono riuscito a calcolare il percorso per un errore del servizio. Riprova; se succede ancora, prova con altri punti." | Riprova · Modifica ricerca | generica |
| "Errore nel rendering della mappa: …" | "Il percorso è stato calcolato ma la mappa non si è potuta preparare. Riprova." | Riprova | certa |
| "Errore imprevisto: …", "Non trovo OTP_routing.py: …", qualunque altro testo | "Non sono riuscito a calcolare il percorso. Riprova tra qualche minuto." | Riprova | generica |

Il testo grezzo del backend non si mostra. [ASSUNZIONE] Un "Dettagli tecnici" richiudibile con
il solo messaggio senza traceback può aiutare chi segnala un problema: domanda aperta n. 7.

### 8.2 Altre rotte

| Rotta e testo | Messaggio per l'utente |
|---|---|
| `/login` "Utente non trovato." o "Password errata." | "Username o password non corretti." (unico messaggio per entrambi, M9) |
| `/signup` "Username già esistente." | Accanto al campo: "Questo username è già usato. Scegline un altro." |
| `/signup` "Email già esistente." | Accanto al campo: "Esiste già un account con questa email. Vuoi accedere?" + link Accedi |
| `/signup` "Username, email e password sono obbligatori." | Prevenuto nel browser; se arriva: errori accanto ai campi vuoti |
| `/signup` "Errore database: …" | "Non sono riuscito a creare l'account. Riprova tra poco." |
| `/signup` "Utente creato con successo. Ora puoi fare login." | Non mostrato: si passa all'accesso automatico e al Benvenuto |
| `/logout` "Logout effettuato." | "Sei uscito." |
| `/login` "Benvenuto, {username}." | Non come banner [ASSUNZIONE]: lo username compare nella navigazione |
| `/api/geocode` 500 `{"error": …}` | Ritento ×2, poi "Ricerca non disponibile, riprova tra poco" |
| `/debug-route` pagina di accesso con "Errore nel rendering della mappa: …" o nessuna risposta | "Demo non disponibile in questo momento. Riprova tra qualche minuto o leggi come funziona qui sotto." |
| Backend spento su Accedi/Registrati | "Accesso non disponibile in questo momento. Puoi comunque leggere come funziona OpenAccessMap." |

---

## 9. Euristiche applicate

| Euristica | Come si applica in OpenAccessMap |
|---|---|
| Visibilità dello stato | Attesa annunciata dopo 400 ms; messaggio dopo 15 s; conferma esplicita della partenza e dell'arrivo scelti; profilo attivo sempre scritto; "Riduci effetti: attivo/non attivo" |
| Linguaggio dell'utente | "Partenza/Arrivo", non "Origin/Destination"; "Senza mezzi pubblici", non `on_foot`; durata in minuti; niente "query", "segmenti", "path di debug" |
| Controllo e annullamento | "Annulla" durante l'attesa; "Modifica ricerca"; "Salta" nel percorso guidato; "Indietro" in ogni passo; "Salta l'introduzione" |
| Coerenza | Una sola parola per azione (§10); stessi controlli per Partenza e Arrivo; stessi stati di attesa per calcolo ed esempi |
| Prevenzione degli errori | Indirizzi fuori area non selezionabili; nomi di preferito duplicati bloccati prima; avviso di non eliminabilità prima del salvataggio; "Calcola" disabilitato con motivo |
| Riconoscere invece di ricordare | Preferiti, ultime ricerche, profili; riepilogo parametri sul risultato |
| Efficienza | Invio per cercare; preferiti e ultime ricerche rilanciabili; "Modifica ricerca" mantiene tutto; profili per chi pianifica per altri |
| Essenzialità | Pagine operative senza effetti decorativi; una sola azione primaria per schermata |
| Riconoscere e correggere gli errori | Errori classificati con cosa fare (§8); modulo mai perso (errore, annullamento, sessione scaduta) |
| Aiuto e documentazione | Testo d'aiuto breve sotto ogni parametro; pagina Il progetto con limiti e fonti dei dati |
| Accessibilità cognitiva | Una domanda per passo nel percorso guidato; frasi ≤ 20 parole; nessun tempo limite; niente informazioni solo nel colore, solo nella mappa o solo nel 3D; termini spiegati una volta e poi uguali ovunque |
| Ordine del focus | Salta al contenuto → navigazione → contenuto nell'ordine della §2.3; dopo un cambio di pagina o di passo il focus va al titolo; dopo un errore al messaggio |

---

## 10. Voce e parole

### 10.1 Tono
Diretto, concreto, calmo. Frasi brevi, seconda persona singolare ("tu"). Il sistema parla in
prima persona solo nei messaggi d'esito ("Non ho trovato…"). Si dice cosa è successo e cosa fare,
senza scuse ripetute, punti esclamativi o battute. Si promette solo ciò che i dati sostengono.

### 10.2 Glossario dell'interfaccia
| Termine | Significato | Al posto di |
|---|---|---|
| **Percorso** | Il risultato completo da partenza ad arrivo | itinerario, route, path |
| **Partenza / Arrivo** | I due punti della ricerca | Origine/Destinazione, Origin/Destination, from/to |
| **Tappa** | Un tratto del percorso con un solo modo di muoversi | segmento, leg |
| **Ostacolo** | Elemento che può impedire il passaggio (tipo "Barriera" del backend) | barriera architettonica (solo in Il progetto) |
| **Facilitatore** | Elemento che aiuta a passare (tipo "Facilitatore" del backend) | — |
| **Servizio** | Elemento utile lungo il percorso, es. bagno, fontana (tipo "Infrastruttura") [ASSUNZIONE: nome da validare col team] | infrastruttura |
| **Stato dell'ascensore non disponibile** | Oggi per ogni fermata (bug n. 6 del backend) | accessibile, garantito |
| **Accessibile / Accessibilità non garantita** | Solo quando il backend fornirà uno stato affidabile per fermata, con la fonte (dati ATM) | a norma, inaccessibile, chiusa |
| **Sedia a rotelle** (domanda), **in carrozzina** (tappa) | Parametro `wheelchair` | disabile, ♿ da solo |
| **Senza mezzi pubblici** | Parametro `on_foot` | solo a piedi (escluderebbe chi usa la carrozzina) |
| **Velocità** | km/h, con virgola decimale | walk speed, m/s |
| **Preferito** | Luogo salvato nell'account | favourite, label |
| **Profilo** | Insieme di parametri salvato nel dispositivo (S5) | utente, persona |
| **Esempio reale** | Uno dei 6 percorsi senza account | demo, debug, test |
| **Calcola il percorso** | Azione primaria in Pianifica | Invia, Cerca percorso, Vai |
| **Accedi / Esci / Registrati** | Azioni dell'account | Login, Logout, Sign up |

### 10.3 Parole e formule da evitare
"Qualcosa è andato storto", "Ops", "Errore imprevisto" senza seguito; "rivoluzionario",
"intelligente", "smart", "senza barriere", "100% accessibile", "esperienza unica"; "disabile"
come sostantivo (si dice "persona con disabilità"); nomi dei servizi interni (OTP, ORS,
Nominatim) fuori dalla pagina Il progetto; inglese nell'interfaccia; domande negative nelle
caselle; "Clicca qui".

### 10.4 Microcopy di esempio
| Contesto | Testo |
|---|---|
| Azione primaria copertina | "Calcola un percorso" |
| Azione secondaria copertina | "Guarda un esempio reale" |
| Pulsante Pianifica | "Calcola il percorso" |
| Durante l'attesa | "Calcolo il percorso…" |
| Dopo 15 s | "Ci vuole più del solito: il servizio dei mezzi potrebbe essere in avvio. Puoi aspettare o annullare." |
| Annullato | "Calcolo annullato. I dati sono ancora nel modulo." |
| Riepilogo parametri | "In sedia a rotelle · Con i mezzi pubblici · 3,5 km/h · Richiesto alle 15:28" |
| Fermata | "Scendi a Duomo M1 M3. Stato dell'ascensore non disponibile: le fermate non accessibili sono già escluse dove possibile nel calcolo." |
| Preferiti vuoti | "Non hai ancora preferiti. Cerca un indirizzo e spunta «Salva come preferito» prima di calcolare." |
| Ultime ricerche vuote | "Qui troverai le ultime 5 ricerche fatte da questo dispositivo." |
| Ostacoli vuoti | "Nessun ostacolo segnalato lungo i tratti a piedi. I dati vengono da OpenStreetMap e possono essere incompleti." |
| Calcolo senza account | "Per calcolare con i tuoi indirizzi serve un account. Senza account puoi guardare un esempio reale." |
| Banner esempio | "Esempio reale, calcolato ora. Parametri fissi: {parametri dell'esempio, da §2.4}", es. "in sedia a rotelle · senza mezzi pubblici · 5 km/h" |
| Pagina non trovata | "Questa pagina non esiste. Vai a Pianifica o alla copertina." |

Nota sull'ora: `dateTime` della richiesta è in UTC con offset (`+00:00`), mentre gli orari delle
tappe sono locali [VERIFICATO: `get_now_local_iso` in `app/OTP_routing.py`; nella foto attuale la
richiesta risulta 15:28 e la prima tappa parte alle 16:35]. Il frontend converte `dateTime` in ora
di Milano (Europe/Rome) e mostra "Richiesto alle HH:MM" (M15), mai l'orario UTC.

---

## 11. Domande aperte e rischi

### Domande aperte per la persona (e il team)
Risolte il 2026-11-30 (vedi `docs/decisioni.md`): nomi degli esempi (§2.4, verificati eseguendoli),
Account come pagina, "Riduci effetti" (§7.9), dettagli tecnici negli errori (solo "Copia dettagli
per la segnalazione", senza traceback), "Servizi lungo il percorso" per Infrastruttura (mappatura
verificata nei dati, `docs/memoria/esempi-reali.md`).

Ancora aperte:
1. **Area di Milano** per marcare "fuori area": dall'estensione dei dati OSM/GTFS del backend (fase 4, non è una domanda per la persona).
2. ~~Sedia a rotelle predefinita~~ → No con "Nessuna", Sì altrimenti (decisa 2026-11-30).
3. Tipo di difficoltà: scelte e predefinito "Preferisco non indicarlo" decisi; **finalità del dato per il team ancora da chiedere** (serve all'informativa).
4. ~~Omino~~ → cambia nel capitolo 2 secondo come si sceglie di muoversi (decisa 2026-11-30).
5. **Rettifica e cancellazione** dell'account e del dato sulla salute: oggi impossibili dall'interfaccia; a chi scrivere (team).
6. **"Facilitatore" e "Servizio"**: termini da validare nei test di usabilità (alternativa: "aiuto").

### Rischi UX
- **Dati strutturati assenti** (mappa 2D/3D, elenco ostacoli e stazioni): senza adattatore
  restano nella mappa folium, e M7, S1 degradano al ripiego (ADR-002, ADR-004).
- **Errore OTP ambiguo**: "Impossibile calcolare questo percorso con OTP!" non distingue fuori
  area, nessun mezzo accessibile e servizio notturno; il messaggio resta generico.
- **Attesa fino a 3 minuti con chiusura senza messaggio** (`sys.exit`): solo "Annulla" e un
  messaggio di servizio non disponibile proteggono l'utente.
- **Preferiti non eliminabili**: un nome sbagliato resta per sempre; mitigato con avviso e
  verifica dei duplicati, non risolto.
- **Dati nel dispositivo** (percorso guidato, profili, ultime ricerche): si perdono cambiando
  dispositivo o cancellando i dati del browser; va detto dove serve.
- **Backend solo in locale fino alla fase 9**: online, calcolo ed esempi possono non funzionare;
  la copertina deve restare comprensibile da sola.
- **Copertina 3D su telefoni medi**: se la scena rallenta lo scorrimento, va ridotta in automatico
  (qualità adattiva) o sostituita dalla versione statica.
