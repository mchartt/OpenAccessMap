# Design: OpenAccessMap (redesign del frontend)

Fase 5. Ingressi: `docs/brief.md`, `docs/obiettivi.md`, `docs/tipologia.md`, `docs/ux.md` (persone,
modalità per pagina, testi), `docs/architettura.md` (Astro + React, MapLibre, three.js + GSAP),
spunti della persona in `docs/memoria/idee-persona-design.md`, riferimenti in
`docs/memoria/riferimenti-design.md`.

## 0. Contesto di prodotto

**Modalità** (da `docs/ux.md` §3): Copertina = Esperienza → Persuadere; Esempi = Persuadere/Operare;
Accedi, Registrati, Benvenuto, Pianifica, Calcolo, Risultato, Account = Operare; Il progetto,
Accessibilità, Privacy = Leggere. L'audacia si spende nella copertina e nella mappa del risultato;
le pagine Operare rispettano i modelli noti con dettagli precisi.

**Mondo del soggetto.**
- *Soggetto concreto*: la strada di Milano vista all'altezza di una ruota o di un bastone:
  marciapiedi, bordi alti qualche centimetro, scivoli, attraversamenti, fermate, ascensori.
- *Pubblico*: chi usa la sedia a rotelle, chi ha difficoltà di movimento, chi accompagna, i
  curiosi (docente compresa); telefono e computer alla pari.
- *Compito principale*: calcolare un percorso e capire **prima di uscire** cosa si incontra.
- *Elementi del mondo che possono diventare forma*:
  1. **la sezione della strada**: un bordo marciapiede è un gradino di pochi centimetri; il
     disegno tecnico in sezione (profilo) rende visibile ciò che una mappa vista dall'alto nasconde;
  2. **il plastico architettonico**: la città come modello bianco su cui si posa un unico filo
     colorato, il percorso;
  3. **la segnaletica stradale italiana**: cartelli blu di indicazione, gialli dei cantieri
     (temporaneo, attenzione), verdi; pittogrammi leggibili da lontano;
  4. **l'ora blu milanese e la luce dei lampioni al sodio** sul selciato e sulle rotaie del tram;
  5. **le linee della metropolitana** come informazione (colori reali M1-M5, solo come dato).

## 1. Concept

Tre direzioni con nome. Ogni piano compatto è già passato dalla revisione contro i default
(§1.4): sotto ogni concept, cosa è stato cambiato e perché.

### 1.1 «Plastico» (Consigliato)
**Idea**: Milano come un plastico architettonico bianco, su cui il percorso è un unico filo
colorato; quando serve capire, la città si **taglia in sezione** e mostra i centimetri che contano.

**Elemento firma** (rivisto dopo la critica, §1.5): la **Linea del percorso**. Prima stesura: il profilo in sezione del percorso. Sotto la mappa del risultato (e nel
capitolo 3 della copertina) il percorso si legge anche come una linea orizzontale che scende e sale
dove ci sono bordi, scivoli, fermate: ogni ostacolo è una tacca con la sua scheda. È una vista che
nessuna app di mappe offre e nasce dal problema reale (i bordi si vedono solo in sezione).
[Da verificare in costruzione: il backend non dà l'altezza del bordo in cm; la sezione mostra la
**presenza e la posizione** degli elementi lungo il tratto, non quote inventate.]

**Passeggiata della copertina**: primo schermo = nome, frase del brief, due azioni, su un plastico
bianco di Milano in luce radente (versione statica: render dello stesso plastico) → scorrendo, la
camera scende all'altezza della strada, l'omino entra (cap. 1, si ferma davanti a un bordo) → il
plastico si scompone in strati: strade, mezzi, ostacoli, servizi (cap. 2-3, l'omino cambia tra
carrozzina e a piedi) → il filo del percorso si posa, la città si taglia e mostra il profilo con le
tacche (cap. 3) → arrivo, la camera risale e lascia le due azioni (cap. 4) → tre promesse, fonti
dei dati, esempi reali, il progetto.

**Piano compatto**
| Ruolo | Nome | Hex | Note (contrasto calcolato) |
|---|---|---|---|
| Sfondo | Gesso | `#F3F4F2` | grigio freddo da modellino, non crema |
| Testo e superfici scure | Grafite | `#1C2125` | 14,7:1 su Gesso; azione primaria = Grafite pieno, testo bianco 16,2:1 |
| Struttura | Cartone | `#AEB4B1` | solo volumi e decorazioni non essenziali (1,9:1); bordi essenziali `#5B6368` (5,6:1) |
| Percorso (filo) | Filo | `#E2531B` | arancio segnale; 3,5:1: solo linee e icone, mai testo |
| Ostacolo | Rosso freno | `#B8312F` | 5,4:1; sempre con forma (tacca/triangolo) + icona |
| Facilitatore | Verde varco | `#1E7A4E` | 4,8:1; forma: cerchio |
| Servizio | Blu sosta | `#2D5BA8` | 6,0:1; forma: quadrato |
Tipografia (dopo la critica): **Archivo** largo (asse larghezza ~118-125) per titoli e nome, come le
scritte dei plastici e delle tavole tecniche; **Atkinson Hyperlegible Next** per testo e dati, con
cifre tabulari. Testo ≥ 18 px, interlinea 1,5.
Layout: griglia a 12 colonne allineata a sinistra; la copertina è una tavola a tutta larghezza
con il testo sul margine sinistro; il risultato è "mappa grande + profilo sotto + colonna
tappe a destra" (a 390 px: profilo e tappe sotto la mappa, mappa ridimensionabile).
```
[ OpenAccessMap                          Progetto Esempi Accessibilità Accedi (Calcola) ]
| Vedi prima di uscire il percorso        .  plastico bianco di Milano, luce radente   |
| che puoi fare davvero.                  .        filo arancio sul tracciato          |
| (Calcola un percorso) (Guarda un esempio reale)                                      |
|______________________________________________________________________________________|
Risultato:  [ mappa 2D/3D .................................. ] [ tappe 1..n         ]
            [ profilo in sezione: ‾‾‾\_ tacca _/‾‾‾ fermata ‾‾ ] [ ostacoli, servizi  ]
```
Principi: un solo colore forte (il filo) su una città neutra; la profondità viene dalla luce sul
plastico, non da ombre di interfaccia; ogni informazione colorata ha anche forma ed etichetta.
Movimento: cinematografico nella copertina (luce, camera, scomposizione a strati), funzionale
altrove (la mappa segue la tappa selezionata).

### 1.2 «Segnaletica»
**Idea**: l'interfaccia parla la lingua dei **cartelli stradali italiani**: blu di indicazione per
orientarsi e agire, giallo dei cantieri per ciò che può fermarti, verde per ciò che aiuta.
Leggibilità prima di tutto: i cartelli sono progettati per essere letti al volo da tutti.

**Elemento firma**: le **schede-cartello** degli elementi del percorso (forma, pittogramma
disegnato su misura, nome grande) e la copertina come una strada in 3D isometrico dove i cartelli
si alzano al passaggio dell'omino.

**Passeggiata della copertina**: primo schermo = un grande cartello blu "OpenAccessMap" con
freccia di direzione verso le due azioni → scorrendo, una strada isometrica: l'omino avanza, un
cartello giallo si alza davanti al bordo alto (cap. 1) → cartelli di scelta (carrozzina, a piedi,
velocità) (cap. 2) → il percorso devia, i cartelli verdi segnano scivoli e ascensori (cap. 3) →
cartello d'arrivo (cap. 4).

**Piano compatto**
| Ruolo | Nome | Hex | Note |
|---|---|---|---|
| Sfondo | Bianco cartello | `#FFFFFF` | |
| Azione e intestazioni | Blu indicazione | `#0B4F9C` | 8,0:1 con bianco, nei due versi |
| Ostacolo / attenzione | Giallo cantiere | `#FFD100` | solo come **fondo** con testo scuro (11,9:1); mai su bianco (1,5:1) |
| Facilitatore | Verde | `#007A5E` | 5,3:1 su bianco |
| Testo | Asfalto | `#1A1A1A` | 17,4:1 |
| Errore | Rosso divieto | `#C8102E` | 5,9:1 |
Tipografia: **Overpass** (derivata dal Highway Gothic dei cartelli stradali) per titoli e
cartelli, **Atkinson Hyperlegible Next** (progettata per l'ipovisione) per il testo.
Layout: blocchi pieni di colore a tutta larghezza come pannelli di segnaletica, testo allineato a
sinistra, pittogrammi grandi; nessuna scheda con ombra.
Principi: forme e colori hanno il significato dei cartelli (mai decorativi); un pittogramma per
ogni categoria, disegnato con lo stesso tratto.
Rischio: somigliare alla segnaletica ATM/metropolitana se si esagera; si usa la grammatica dei
cartelli stradali generici, non elementi di un marchio.

### 1.3 «Ora blu»
**Idea**: Milano all'**ora blu**, quando le facciate diventano blu e i lampioni al sodio accendono
il selciato: il percorso è una scia di luce calda che attraversa la città scura. Il più
cinematografico dei tre.

**Elemento firma**: la **scia di luce** del percorso nella città 3D notturna, con la luce che
"accende" gli ostacoli come i lampioni accendono il selciato.

**Passeggiata della copertina**: primo schermo = città 3D in penombra blu, titolo chiaro, due azioni
→ scorrendo, i lampioni si accendono lungo il percorso dell'omino (cap. 1-2) → la luce rivela un
bordo alto e devia (cap. 3) → alba sull'arrivo (cap. 4); poi le pagine dell'app passano al
"mattino" (chiare).

**Piano compatto**
| Ruolo | Nome | Hex | Note |
|---|---|---|---|
| Sfondo copertina | Notte | `#0F1B2D` | blu profondo, non nero |
| Percorso e azione in copertina | Lampione | `#F2B13E` | 9,2:1 su Notte; testo scuro su Lampione 9,2:1 |
| Testo su Notte | Facciata | `#E6EAF0` | 14,3:1 |
| Testo secondario | Pietra | `#8A97AA` | 5,8:1 su Notte |
| Sfondo app | Mattino | `#F7F8FA` | testo `#13233A` 14,9:1 |
| Accento app | Rame | `#B5651D` | 4,1:1: solo testo grande e icone; da scurire per il testo |
Tipografia: **Familjen Grotesk** per i titoli (grottesco con carattere), **Atkinson Hyperlegible
Next** per il testo.
Layout: copertina a tutto schermo, testo centrato basso come i titoli di un film; app chiara con
colonna centrale.
Principi: la luce è l'unico colore caldo e indica sempre il percorso o l'azione.
Rischio: due mondi (notte nella copertina, giorno nell'app) da tenere coerenti; un fondo scuro con
un accento caldo si avvicina al default "fondo scuro + un accento".

### 1.4 Revisione contro i default (seconda passata)
| Concept | Cosa usciva "da stampino" nella prima stesura | Cosa è cambiato e perché |
|---|---|---|
| Plastico | Sfondo bianco caldo tipo carta con serif ad alto contrasto (default 1) | Gesso grigio freddo da modellino e una sola famiglia grottesca a larghezze variabili: viene dalle tavole tecniche, non dal "lusso editoriale" |
| Plastico | Profilo altimetrico con quote in cm | Il backend non dà le quote: la sezione mostra posizione e tipo degli elementi, mai numeri inventati |
| Plastico | Percorso verde come nelle tavole della persona | Verde riservato ai facilitatori; il filo è arancio segnale, che non confligge con le linee metro né con gli stati |
| Segnaletica | Icone in riquadri arrotondati con ombra (kit SaaS, default 4) | Pannelli pieni senza ombra e pittogrammi su misura |
| Segnaletica | Etichette maiuscole spaziate sui cartelli | Maiuscole solo dove il cartello reale le usa (nomi brevi), mai come occhiello sopra i titoli |
| Ora blu | Quasi nero con accento acido (default 2) | Blu notte reale (colore dell'ora blu) e giallo sodio dei lampioni: entrambi presi dal soggetto |
| Tutti | Inter (tavola della persona) | Archivo, Overpass, Familjen Grotesk, Atkinson Hyperlegible: scelte motivate dal soggetto (tavole tecniche, cartelli, ipovisione) |
| Tutti | Slogan "Milano senza barriere" | Frase del brief, verificabile: "vedi prima di uscire il percorso che puoi fare davvero" |

### 1.5 Critica indipendente e arbitraggio
Rapporto: `docs/revisioni/fase5-concept-2026-11-30.md`. Esito: **Plastico regge meglio** (passa con
correzioni); Segnaletica debole su identità e rischio di sembrare segnaletica ufficiale; Ora blu
debole su accessibilità, fattibilità e coerenza. Correzioni accolte e applicate a Plastico:
1. **Linea del percorso** al posto del profilo in sezione: diagramma lineare come una linea della
   metro, in scala sui minuti reali; tratti a piedi sottili, tratti in mezzo spessi con il badge
   della linea; ostacoli, facilitatori e servizi come tacche in ordine lungo il tratto (posizione
   ricavata proiettando gli elementi del ponte sulla polilinea, distanza in metri dalla partenza);
   **nessun dislivello disegnato**. È un elenco ordinato (`<ol>`) navigabile da tastiera; ogni
   tacca apre la sua scheda. Nella copertina resta fissa sullo schermo e si riempie capitolo per
   capitolo. Il taglio in sezione rimane solo come illustrazione dichiarata del capitolo 1, in SVG, senza quote.
2. **Ostacolo** = triangolo Grafite con anello Rosso freno (non un triangolo rosso sul filo
   arancio); il **Filo** ha un bordo scuro di 2 px per restare ≥ 3:1 su Cartone, satellite e stradale.
   Le tratte metro non si colorano con il colore di linea: basta il badge (niente collisioni con
   verde/blu degli elementi).
3. **Testo e dati in Atkinson Hyperlegible Next**; Archivo largo solo per titoli e nome; niente
   larghezza stretta.
4. **3D ridotto**: la città è MapLibre (`fill-extrusion` su tile OpenFreeMap, stile chiaro "gesso"),
   la stessa base della vista 3D del risultato; three.js solo come livello personalizzato per
   l'omino e il filo; la scomposizione a strati si fa accendendo livelli MapLibre separati.
5. L'immagine statica del plastico (LCP) dimensionata per 390 px e nel budget; con "Riduci effetti"
   la Linea del percorso resta interamente leggibile.
6. La segnaletica stradale non è più una fonte di forme (§0); resta la regola: un ruolo, una forma,
   un'etichetta.
Nota su Ora blu: il dato "lampioni al sodio" è probabilmente superato (conversione a LED) e non va
usato come argomento senza verifica.

Tavola visiva per scegliere: `docs/context/concept/concept-board.html` (artifact privato
https://claude.ai/artifact/NjsY2NvJU9Kg6SisxGxg5A).

## Approvazioni
| Data | Cosa | Esito |
|---|---|---|
| | Concept | in attesa della scelta della persona |
