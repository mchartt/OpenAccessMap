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

## 2. Scelta
**Plastico**, con le correzioni della critica (§1.5). Scelto dalla persona il 2026-11-30.
Segnaletica e Ora blu restano qui come storia delle alternative.

## 3. Direzione artistica (Plastico)

### 3.1 Palette (ruoli; contrasti calcolati con lo script di `design-sito`)
| Ruolo | Nome | Hex | Contrasti verificati |
|---|---|---|---|
| Sfondo pagina | Gesso | `#F3F4F2` | — |
| Superficie (pannelli, campi) | Bianco | `#FFFFFF` | — |
| Testo principale, azione primaria | Grafite | `#1C2125` | 14,7:1 su Gesso, 16,2:1 su Bianco; testo Bianco su Grafite 16,2:1 |
| Testo secondario | Grafite chiaro | `#5B6368` | 5,6:1 su Gesso, 6,1:1 su Bianco |
| Bordi dei controlli (campi, interruttori) | Bordo | `#7A817E` | 3,6:1 su Gesso, 4,0:1 su Bianco (≥ 3:1 per componenti, WCAG 1.4.11) |
| Volumi e decorazioni non essenziali | Cartone | `#AEB4B1` | mai unico portatore di informazione |
| Fondo della base della città | Base | `#E6E8E6` | Grafite su Base 13,2:1 |
| Percorso (filo) | Filo | `#E2531B` | sempre con **bordo Grafite 2 px** (Grafite su Cartone 7,7:1); Filo su Grafite 4,2:1; mai testo arancio |
| Ostacolo | Rosso freno | `#B8312F` | **bordo** di un triangolo con fondo Bianco e pittogramma Grafite (16,2:1), alone Bianco 2 px; bordo su Bianco 6,0:1 |
| Facilitatore | Verde varco | `#1E7A4E` | 5,3:1 su Bianco; forma: **cerchio**, pittogramma Bianco, alone Bianco 2 px |
| Servizio | Blu sosta | `#2D5BA8` | 6,6:1 su Bianco; forma: **quadrato** con angoli 5/48 del lato, pittogramma Bianco, alone Bianco 2 px |
| Errore (stato) | Rosso freno | `#B8312F` | testo 5,4:1 su Gesso; sempre con icona e testo |
| Successo (stato) | Verde varco | `#1E7A4E` | 4,8:1 su Gesso; sempre con icona e testo |
| Fondo avviso | Rosa freno | `#FCE9E3` | Grafite su Rosa freno 13,8:1 |
| Fuoco tastiera | Grafite + alone Bianco | — | anello Grafite 3 px con spazio Bianco 2 px: visibile su ogni fondo chiaro e sulla mappa |

Regole: un solo colore forte (Filo) e solo per il percorso; tre colori semantici solo per i tipi di
elemento, sempre con forma ed etichetta; le linee metro si indicano con il badge (nome della
linea), non con il colore di linea. **Un solo tema chiaro** per scelta (il "plastico" è bianco);
il tema scuro resta una Could (C1) e i token sono già organizzati per ruoli per permetterlo.

### 3.2 Tipografia
- **Archivo** (Google Fonts, OFL), larghezza ~118-125, pesi 700-800: titoli, nome, numeri di testata.
- **Atkinson Hyperlegible Next** (Google Fonts, OFL), pesi 400/600/700: testo, interfaccia, dati
  (cifre tabulari per orari e durate).
- Scala (base 18 px, rapporto ~1,25, fluida con `clamp`): copertina `clamp(2.5rem, 6vw, 4.75rem)`;
  H1 pagine `clamp(2rem, 4vw, 3rem)`; H2 `clamp(1.5rem, 2.6vw, 2rem)`; H3 1,375 rem; testo 1,125 rem
  interlinea 1,55; piccolo 1 rem (mai sotto 16 px). Righe ≤ 66 caratteri.
- Titoli con `text-wrap: balance`; nessun occhiello maiuscolo, nessuna parola evidenziata a colori
  nei titoli.

### 3.3 Logo
Marchio derivato dall'elemento firma: **una Linea del percorso in miniatura** (tratto sottile, tratto
spesso, tratto sottile, con le due fermate cerchiate) in Filo con bordo Grafite, seguita dal nome in
Archivo largo. File: `docs/context/concept/logo-openaccessmap.svg` (versione orizzontale) e marchio
da solo per favicon (fase 6). Niente simbolo della sedia a rotelle nel logo: il prodotto serve
quattro pubblici.

### 3.4 Forme e spazi
- Raggi: 4 px pulsanti e campi; 8 px pannelli; 0 sulla mappa e sui render (sono "tavole").
- Spaziature: 4, 8, 12, 16, 24, 32, 48, 64, 96 px.
- Bersagli tattili ≥ 44 × 44 px; pulsanti alti ≥ 48 px.
- Nessuna ombra d'interfaccia: la profondità viene dalla luce sul plastico e dai bordi; i pannelli
  si separano con bordo `#AEB4B1` o con fondo Bianco su Gesso.
- Griglia 12 colonne, testo allineato a sinistra; a 390 px una colonna. Breakpoint: solo 768, 1024, 1440 px.
- **Segnali degli elementi** (decisione del 2026-11-30, `docs/decisioni.md`, che supera §1.5 punto 2):
  ostacolo = triangolo Bianco con bordo Rosso freno (segnale stradale di pericolo, Convenzione di
  Vienna / Codice della strada); facilitatore = cerchio Verde varco (verde = condizione sicura,
  ISO 7010); servizio = quadrato Blu sosta con angoli 5/48 (indicazione e servizi). Tutti con alone
  Bianco 2 px; 32 px visibili al minimo (bersaglio 44 px), 44 px nella Linea orizzontale. Partenza e
  Arrivo = cerchio Grafite con bersaglio e bandiera, mai lettere «P» / «A». Nessun cartello ufficiale
  copiato. Token e contrasti: `DESIGN.md` §2, §7, §13.

### 3.5 Immagini, illustrazione, icone
- **Niente foto di persone generate**, niente foto stock generiche. Le immagini sono **render della
  città-plastico** (dalla stessa scena 3D: MapLibre `fill-extrusion` su OpenFreeMap con stile
  "gesso", più il livello three.js per omino e filo) e **diagrammi SVG**.
- **L'omino**: figura geometrica essenziale in Grafite (testa sfera, corpo cilindro), due varianti
  coerenti: **in carrozzina** e **a piedi con bastone**; cambia nel capitolo 2.
- **Icone di interfaccia**: Lucide (licenza ISC), tratto 2 px. **Pittogrammi degli elementi** (bordo
  marciapiede, scivolo, attraversamento, ascensore, panchina, fontana, bagno, bar): disegnati su
  misura in SVG nello stile dei simboli pubblici (AIGA/DOT, ISO 7001), dentro i tre segnali di §3.4:
  Grafite nel triangolo dell'ostacolo, Bianchi nel cerchio e nel quadrato. Partenza e Arrivo:
  bersaglio e bandiera Bianchi nel cerchio Grafite.
- Video (facoltativi, ultimi nella linea di taglio): Remotion o registrazione della scena.

### 3.6 Movimento
- Durate: 160 ms (stati), 240 ms (pannelli), 600 ms (transizioni di mappa); curva
  `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- Copertina: scroll nativo; GSAP ScrollTrigger con `scrub` collega i capitoli; la Linea del percorso
  resta fissa e si riempie; gli strati della città si accendono uno alla volta; un solo momento
  orchestrato per capitolo.
- App: solo movimento che risponde all'utente (la mappa inquadra la tappa scelta, comparsa degli stati).
- `prefers-reduced-motion` o "Riduci effetti": nessuna animazione di camera, nessuno `scrub`;
  capitoli statici equivalenti; la Linea del percorso è già completa.

## 5. Mockup
Tavole: copertina (versione statica) e risultato in modalità esempio, a 1440 e 390 px, costruite
con i token reali (`frontend/src/styles/tokens.css`, `base.css`) e con **dati e geometria reali**
dell'esempio 5 registrati dal backend il 2026-11-30 (`docs/context/mockup/esempio5-registrato.json`),
resi in MapLibre con lo stile "gesso" (`docs/context/mockup/render-gesso.html`: tile OpenFreeMap
ricolorate, etichette nascoste in copertina, edifici bianchi a luce morbida, filo con bordo Grafite).
Generatore: `python3 docs/context/mockup/build_mockup.py <esempio.json> <cartella render>` →
`mockup.html` (non versionato: 1,3 MB di immagini incorporate). Artifact privato:
https://claude.ai/artifact/Gyw7o9ohcCW9M2ycZAg2RY
Da notare: l'omino (livello three.js) non è nei render; i nomi delle fermate del backend arrivano in
minuscolo e vengono messi in maiuscola iniziale dal frontend (regola di formattazione, non dato inventato).

### 5.1 Mockup v3 (dopo la revisione dei cancelli 5 e 5b)
Generatore: `python3 docs/context/mockup/build_mockup_v3.py docs/context/mockup/esempio5-registrato.json <cartella render>`
(render da `render-gesso.html`). Stesso artifact: https://claude.ai/artifact/Gyw7o9ohcCW9M2ycZAg2RY
Correzioni applicate: azioni nel primo schermo a 390 px (cartiglio prima del plastico); un solo
`<ol>` semantico per la Linea a ogni larghezza (SVG decorativo); segnali sulla mappa con priorità e
linee di richiamo; Partenza e Arrivo come pittogrammi (bersaglio, bandiera); valori del mockup
portati nei token (design system 2.0.0); facilitatore = cerchio verde; alone sui segnali;
pittogrammi ridisegnati (bordo alto, attraversamenti con e senza segnale sonoro, tram e autobus di
lato, bastone) e provati a 64/44/32/24 px su bianco, cartone, filo e satellite; avviso senza barra
laterale; capitoli come fermate di una linea invece della griglia 1-2-3-4; 6 esempi con il modo
(mezzi o senza); cartiglio come tavola (legenda, nord, "Tavola 1 di 4", coordinate);
plastico con percorso in diagonale e ostacolo in primo piano; "Accessibilità della fermata non
disponibile" per i tram; breakpoint 768/1024.
Limite noto: MapLibre non disegna ombre portate; luce radente e ombre lunghe arriveranno con il
livello three.js della scena.

## Approvazioni
| Data | Cosa | Esito |
|---|---|---|
| 2026-11-30 | Concept | **Plastico** scelto dalla persona |
| 2026-11-30 | Mockup v3 e design system 2.0 | **Approvati** dalla persona; cartiglio con esempio datato in copertina approvato |
