# DESIGN.md: OpenAccessMap, sistema «Plastico»

Versione **2.0.0** (2026-11-30). 1.0.0: prima emissione. 2.0.0: segnali degli elementi secondo la decisione aggiornata (token `--marker-*` e `--color-obstacle*` sostituiti da `--sign-*`; Partenza/Arrivo senza lettere), token della Linea verticale e del cartiglio, breakpoint unici. Rinominare token rompe il contratto, quindi versione maggiore. Direzione artistica approvata: `docs/design.md`
§1.1, §1.5 (correzioni della critica, vincolanti) e §3. Questo file descrive il sistema per
persone e agenti (struttura compatibile con Impeccable e Google Stitch).

Fonti uniche dei valori:
- `frontend/src/styles/tokens.css`: token a tre livelli (primitivi `--oam-*`, semantici, di componente). **Fonte unica.**
- `frontend/src/styles/base.css`: superfici del browser, tipografia di base, fuoco, salta al contenuto.
- `docs/design-tokens.json`: gli stessi valori in formato W3C Design Tokens, generato da `tokens.css`.
- `docs/componenti/`: una scheda per componente (props, varianti, stati, tastiera, lettore di schermo).

Regola per chi scrive codice: componenti e pagine usano **solo token semantici o di componente**,
mai `--oam-*` né colori, misure o durate scritti a mano. Ogni modifica al sistema aggiorna insieme
`tokens.css`, `design-tokens.json` e questo file, e rifà la verifica dei contrasti (§13) con `python3 ops/design_tokens_check.py . --write-json --table`.

---

## 1. Atmosfera e principi

**Aggettivi**: tecnico, calmo, preciso, chiaro, concreto.

Milano come un **plastico architettonico bianco** su cui si posa un unico filo colorato: il
percorso. Il mondo visivo viene dalle tavole tecniche e dai modellini di architettura: grigio
freddo da gesso, volumi in cartone, scritte larghe da tavola, un solo colore forte.

Principi:
1. **Un solo colore forte, e solo per il percorso** (Filo, arancio segnale). Mai per testo, pulsanti o decorazioni.
2. **Un ruolo, un segnale, un'etichetta.** Ostacolo = triangolo Bianco con bordo Rosso freno, facilitatore = cerchio Verde varco, servizio = quadrato Blu sosta (grammatica dei segnali pubblici, decisione del 2026-11-30); il colore non è mai l'unico portatore di informazione.
3. **La profondità viene dalla luce sul plastico e dai bordi**, non da ombre d'interfaccia.
4. **Nessuna informazione esiste solo nella mappa o solo nel 3D**: tutto è anche in testo e in elenchi.
5. **Si mostra solo ciò che i dati sostengono**: posizione e tipo degli elementi, mai quote o percentuali inventate.
6. Audacia spesa nella copertina e nella mappa del risultato; le pagine «Operare» seguono modelli noti con dettagli precisi.

**Cosa il sito NON è**: non è un'app di mappe generica, non è un sito "lusso editoriale" su carta
crema, non è un kit SaaS con schede ombreggiate, non imita la segnaletica ufficiale o ATM, non usa
la sedia a rotelle come simbolo del prodotto.

Tema: **un solo tema chiaro** per scelta. Il tema scuro (Could C1) si aggiungerà ridefinendo solo
i token semantici in `:root[data-theme="dark"]`: i token di componente puntano solo a semantici e
`base.css` non usa primitivi (lo verifica lo script di §13).

---

## 2. Colore

### 2.1 Palette (primitivi)
| Nome | Token primitivo | Esadecimale | OKLCH |
|---|---|---|---|
| Gesso | `--oam-color-gesso` | `#F3F4F2` | `oklch(96.58% 0.0028 128.49)` |
| Bianco | `--oam-color-bianco` | `#FFFFFF` | `oklch(100% 0 0)` |
| Grafite | `--oam-color-grafite` | `#1C2125` | `oklch(24.44% 0.0106 242.15)` |
| Grafite medio [derivato] | `--oam-color-grafite-medio` | `#3A4145` | `oklch(37.03% 0.0116 232.7)` |
| Grafite chiaro | `--oam-color-grafite-chiaro` | `#5B6368` | `oklch(49.45% 0.0128 235.04)` |
| Bordo | `--oam-color-bordo` | `#7A817E` | `oklch(59.64% 0.0094 168.55)` |
| Cartone | `--oam-color-cartone` | `#AEB4B1` | `oklch(76.43% 0.0079 164.87)` |
| Base | `--oam-color-base` | `#E6E8E6` | `oklch(92.89% 0.0034 145.55)` |
| Filo | `--oam-color-filo` | `#E2531B` | `oklch(62.79% 0.1888 38.87)` |
| Rosso freno | `--oam-color-rosso-freno` | `#B8312F` | `oklch(52.19% 0.1723 26.17)` |
| Verde varco | `--oam-color-verde-varco` | `#1E7A4E` | `oklch(51.54% 0.1096 157.45)` |
| Blu sosta | `--oam-color-blu-sosta` | `#2D5BA8` | `oklch(48.08% 0.1338 260.09)` |
| Rosa freno | `--oam-color-rosa-freno` | `#FCE9E3` | `oklch(94.76% 0.0223 38.33)` |

I valori OKLCH sono calcolati dagli esadecimali approvati e tornano esattamente allo stesso
esadecimale (verificato dallo script).

### 2.2 Ruoli (semantici)
| Ruolo | Token | Valore | Uso | Contrasto verificato |
|---|---|---|---|---|
| Sfondo pagina | `--color-bg` | Gesso | fondo di tutte le pagine | Grafite 14,71:1 |
| Superficie | `--color-surface` | Bianco | pannelli, campi, schede | Grafite 16,23:1 |
| Superficie attenuata | `--color-surface-muted` | Base | fondo città, passaggio su controlli chiari | Grafite 13,18:1; Grafite chiaro 4,97:1 |
| Superficie premuta | `--color-surface-pressed` | Cartone | controllo chiaro premuto | solo testo Grafite (7,70:1) |
| Testo | `--color-text` | Grafite | testo, titoli, link | ≥ 13,18:1 su ogni fondo chiaro |
| Testo secondario | `--color-text-muted` | Grafite chiaro | aiuti, metadati, segnaposto | 5,55 su Gesso, 6,12 su Bianco, 4,97 su Base; **mai su Cartone** (2,91) |
| Testo su azione | `--color-on-action` | Bianco | etichette su Grafite | 16,23:1 |
| Link | `--color-link` | Grafite | link sempre sottolineati | come testo |
| Azione | `--color-action` | Grafite | pulsante primario | Bianco 16,23:1 |
| Azione, passaggio | `--color-action-hover` | Grafite medio [derivato] | | Bianco 10,39:1 |
| Azione, premuto | `--color-action-active` | Grafite chiaro | | Bianco 6,12:1 |
| Bordo dei controlli | `--color-border-control` | Bordo | campi, interruttori, caselle | 3,61 Gesso, 3,99 Bianco, 3,24 Base (≥ 3:1, WCAG 1.4.11) |
| Bordo controlli, passaggio | `--color-border-control-hover` | Grafite chiaro | | 6,12 su Bianco |
| Bordo decorativo | `--color-border-decor` | Cartone | separa pannelli; mai unico portatore di informazione | esente |
| Percorso | `--color-route` | Filo | **solo** linee e icone del percorso, mai testo | 4,24 contro il suo bordo Grafite |
| Bordo del percorso | `--color-route-casing` | Grafite | **obbligatorio**, 2 px per lato | 7,70 su Cartone, 13,18 su Base |
| Ostacolo: fondo | `--sign-obstacle-fill` | Bianco | triangolo | — |
| Ostacolo: bordo | `--sign-obstacle-border` | Rosso freno | bordo del triangolo | 5,97 contro alone e fondo Bianco |
| Ostacolo: pittogramma | `--sign-obstacle-pictogram` | Grafite | disegno nel triangolo | 16,23 sul Bianco |
| Facilitatore | `--sign-facilitator` | Verde varco | cerchio | 5,32 contro l'alone |
| Servizio | `--sign-service` | Blu sosta | quadrato, angoli 5/48 | 6,62 contro l'alone |
| Pittogramma su cerchio e quadrato | `--sign-pictogram` | Bianco | disegno nel segnale | 5,32 / 6,62 |
| Alone dei segnali | `--sign-halo` | Bianco | 2 px esterni a ogni segnale | 3,83 sul Filo, 16,23 sul bordo Grafite; su Cartone 2,11 (non porta contrasto, vedi §7) |
| Partenza / Arrivo | `--sign-terminal-fill`, `--sign-terminal-pictogram` | Grafite / Bianco | cerchio con bersaglio / bandiera | 16,23; cerchio 7,70 su Cartone, 4,24 sul Filo |
| Badge linea | `--color-line-badge` / `--color-on-line-badge` | Grafite / Bianco | nome della linea dei mezzi | 16,23:1 |
| Errore | `--color-danger` | Rosso freno | testo e bordo di errore, sempre con icona e testo | 5,41 Gesso, 5,97 Bianco, 5,09 Rosa freno |
| Fondo avviso | `--color-danger-surface` | Rosa freno | avvisi ed errori di compito | Grafite 13,84:1 |
| Successo | `--color-success` | Verde varco | conferme, sempre con icona e testo | 4,82 Gesso, 5,32 Bianco; **mai testo su Base** (4,32) |
| Fuoco | `--color-focus` + `--color-focus-halo` | Grafite + Bianco | anello 3 px, spazio e alone Bianco 2 px | 14,71 su Gesso; alone 16,23 su Grafite |
| Disabilitato | `--color-disabled-*` | Base, Grafite chiaro, Cartone | sempre con il motivo in testo | testo 4,97:1 |
| Selezione | `--color-selection-*` | Grafite / Bianco | `::selection` | 16,23:1 |
| Mappa | `--color-map-land`, `-building`, `-road` | Base, Cartone, Bianco | stile «gesso» | vedi §8.2 |

Regole:
- Le linee della metropolitana si indicano con il **badge** (nome della linea), mai con il colore di linea.
- Nessun colore di «avviso giallo» e nessun «accento» generico: il sistema non li prevede.
- I tre colori degli elementi servono solo ai tipi di elemento, sempre con forma ed etichetta.

---

## 3. Tipografia

| Ruolo | Token | Famiglia | Pesi |
|---|---|---|---|
| Titoli, nome, numeri di testata | `--font-display` | **Archivo** largo (`font-stretch: 125%`, asse 118-125) | 700, 800 |
| Testo, interfaccia, dati | `--font-text` | **Atkinson Hyperlegible Next** | 400, 600, 700 |

Entrambe Google Fonts, licenza OFL. Niente larghezza stretta. Cifre tabulari
(`font-variant-numeric: tabular-nums`) per orari, durate, distanze e velocità (`time`, `data`,
tabelle, classe `.text-tabular`).

Scala (base 18 px, rapporto ~1,25; `html` resta al 100% per rispettare le preferenze del browser):
| Livello | Token | Valore | A 390 px | A 1440 px | Interlinea |
|---|---|---|---|---|---|
| Copertina | `--font-size-cover` | `clamp(2.5rem, 6vw, 4.75rem)` | 40 px | 76 px | 1,1 [derivato] |
| Titolo nel cartiglio della copertina | `--cover-title-size` | `clamp(1.9rem, 2.7vw, 2.7rem)` | 30 px | 39 px | 1,1 [derivato dal mockup v2] |
| H1 | `--font-size-h1` | `clamp(2rem, 4vw, 3rem)` | 32 px | 48 px | 1,2 [derivato] |
| H2 | `--font-size-h2` | `clamp(1.5rem, 2.6vw, 2rem)` | 24 px | 32 px | 1,2 [derivato] |
| H3 | `--font-size-h3` | `1.375rem` | 22 px | 22 px | 1,2 |
| Testo | `--font-size-body` | `1.125rem` | 18 px | 18 px | 1,55 |
| Piccolo | `--font-size-small` | `1rem` | 16 px | 16 px | 1,55 |

Regole: testo mai sotto 16 px; righe ≤ 66 caratteri (`--measure: 66ch`); titoli con
`text-wrap: balance`; nessun occhiello maiuscolo sopra i titoli; nessuna parola evidenziata a
colori nei titoli; H4 e oltre in Atkinson grassetto.

---

## 4. Spazio e griglia

Scala approvata (px): 4, 8, 12, 16, 24, 32, 48, 64, 96.
| Token | Valore |
|---|---|
| `--space-2xs` | 4 px |
| `--space-xs` | 8 px |
| `--space-s` | 12 px |
| `--space-m` | 16 px |
| `--space-l` | 24 px |
| `--space-xl` | 32 px |
| `--space-2xl` | 48 px |
| `--space-3xl` | 64 px |
| `--space-4xl` | 96 px |
| `--space-section` [derivato] | `clamp(48px, 8vw, 96px)` |
| `--space-page-inline` [derivato] | `clamp(16px, 4vw, 48px)` |

Griglia: 12 colonne (`--grid-columns`), gutter 24 px (`--grid-gutter`), testo allineato a sinistra,
larghezza massima 1440 px (`--layout-max`, derivato). A 390 px una colonna.

Breakpoint: **gli unici da usare sono 768, 1024 e 1440 px** (larghezze di prova di
`docs/obiettivi.md` più 1024). Nessun altro valore nelle media query (i 520, 600, 720 e 900 px dei
mockup vanno ricondotti a questi). Le media query non leggono variabili CSS, quindi si scrivono in
`rem`, sempre con `min-width`:
| Nome | Da | Layout |
|---|---|---|
| telefono | 0 (prova a 320 e 390 px) | una colonna; Linea del percorso e tappe sotto la mappa |
| tablet | `48rem` (768 px) | due colonne dove serve |
| computer | `64rem` (1024 px) | risultato: mappa grande + Linea del percorso sotto + colonna tappe a destra |
| largo | `90rem` (1440 px) | larghezza massima del contenuto |

Bersagli tattili ≥ 44 × 44 px (`--target-min`); pulsanti e campi alti 48 px (`--control-height`).

Livelli z con nome [derivati]: `--z-base` 0, `--z-map-controls` 10, `--z-sticky` 20 (Linea del
percorso fissa nella copertina), `--z-header` 30, `--z-dialog` 40, `--z-skip-link` 50.
`scroll-padding-top` = altezza intestazione + 16 px, così il fuoco non finisce mai sotto
l'intestazione fissa (WCAG 2.4.11).

---

## 5. Forma ed elevazione

| Token | Valore | Dove |
|---|---|---|
| `--radius-control` | 4 px | pulsanti, campi, badge, interruttore |
| `--radius-panel` | 8 px | pannelli, avvisi |
| `--radius-map` | 0 | mappa e render (sono «tavole») |
| `--border-width-decor` | 1 px | separatori Cartone |
| `--border-width-control` [derivato] | 2 px | bordi dei controlli, bordo del filo |
| `--border-width-emphasis` [derivato] | 4 px | bordo sinistro degli avvisi, contorno delle fermate |
| `--focus-ring-width` | 3 px | anello di fuoco |
| `--focus-ring-gap` | 2 px | spazio e alone Bianco del fuoco |

**Nessuna ombra d'interfaccia** e nessuna scala di elevazione (scelta approvata, `docs/design.md`
§3.4): i pannelli si separano con il bordo Cartone o con il fondo Bianco su Gesso. L'unico uso di
`box-shadow` è l'alone del fuoco, a riempimento netto senza sfocatura.

---

## 6. Movimento

| Token | Valore | Uso |
|---|---|---|
| `--motion-duration-state` | 160 ms | cambi di stato (colore, bordo) |
| `--motion-duration-panel` | 240 ms | pannelli, elenchi che si aprono |
| `--motion-duration-map` | 600 ms | transizioni di mappa |
| `--motion-easing` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | tutte |

Livelli:
- **Copertina**: cinematografica. Scroll nativo; GSAP ScrollTrigger con `scrub` collega i capitoli; la Linea del percorso resta fissa e si riempie; gli strati della città (livelli MapLibre separati) si accendono uno alla volta. **Un solo momento orchestrato per capitolo.**
- **App**: solo movimento che risponde all'utente (la mappa inquadra la tappa scelta, comparsa degli stati).

**Movimento ridotto**: con `prefers-reduced-motion: reduce` oppure l'interruttore «Riduci effetti»
(attributo `data-motion="reduce"` sulla radice) le durate di pannello e mappa vanno a 0 ms e le
animazioni CSS si fermano; resta solo il cambio di colore degli stati. Nessuna animazione di
camera, nessuno `scrub`, nessun volo né rotazione automatica della mappa; i capitoli della
copertina sono statici equivalenti e la Linea del percorso è già completa. `data-motion="full"`
ripristina il movimento anche se il sistema chiede movimento ridotto (scelta fatta dalla persona
nella pagina Accessibilità, con conferma; `docs/ux.md` §7.9). Per GSAP e MapLibre il codice legge
lo stesso stato (non le variabili CSS).

---

## 7. Iconografia e immagini

- **Icone d'interfaccia**: Lucide (licenza ISC), tratto 2 px, colore del testo; sempre con etichetta visibile o nome accessibile.
- **Segnali degli elementi** (decisione della persona del 2026-11-30, `docs/decisioni.md`): forme e colori della segnaletica pubblica, comprensibili da tutti; pittogrammi disegnati da noi nello stile dei simboli pubblici (AIGA/DOT, ISO 7001). **Nessun cartello ufficiale copiato, nessun marchio ATM.**

| Tipo | Segnale | Fonte della forma | Token | Esempi di pittogramma |
|---|---|---|---|---|
| **Ostacolo** | **triangolo con fondo Bianco, bordo Rosso freno, pittogramma Grafite** | segnale stradale di pericolo (Convenzione di Vienna / Codice della strada) | `--sign-obstacle-fill`, `--sign-obstacle-border`, `--sign-obstacle-pictogram` | bordo marciapiede alto, gradino |
| **Facilitatore** | **cerchio Verde varco, pittogramma Bianco** | verde = condizione sicura (ISO 7010) | `--sign-facilitator`, `--sign-pictogram` | scivolo, attraversamento accessibile, ascensore |
| **Servizio** | **quadrato Blu sosta, angoli 5/48 del lato, pittogramma Bianco** | blu = indicazione e servizi | `--sign-service`, `--sign-pictogram`, `--sign-service-radius` | panchina, fontana, bagno, bar |

  Tutti i segnali hanno un **alone Bianco esterno di 2 px** (`--sign-halo`, `--sign-halo-width`).
  Dimensioni: **32 px visibili** al minimo (`--sign-size`) con bersaglio ≥ 44 px (`--sign-target`);
  **44 px** nella Linea del percorso orizzontale (`--sign-size-line`). Il contrasto lo portano il
  bordo Rosso freno, il cerchio e il quadrato contro l'alone (5,97 / 5,32 / 6,62:1); l'alone su
  Cartone ha solo 2,11:1 e non è il portatore del contrasto, ma senza alone le forme su Cartone
  scendono a 2,52-2,83:1, quindi è obbligatorio. Facilitatore e servizio hanno forme diverse perché
  fra Verde varco e Blu sosta c'è solo 1,24:1. Accanto al segnale c'è sempre l'etichetta (nome e
  categoria) negli elenchi; sulla mappa il nome accessibile.
- **Partenza e Arrivo**: cerchio Grafite con pittogramma Bianco, **bersaglio** per Partenza e **bandiera** per Arrivo. **Mai le lettere «P» / «A»**: «P» si legge come parcheggio. Non sono mai coperti da altri segnali.
- **Immagini**: render della città-plastico (MapLibre `fill-extrusion` su OpenFreeMap, stile «gesso», più il livello three.js per omino e filo) e diagrammi SVG. **Niente foto di persone generate, niente foto stock.**
- **L'omino**: figura geometrica essenziale in Grafite (testa sfera, corpo cilindro), due varianti coerenti: in carrozzina e a piedi con bastone.
- **Logo**: Linea del percorso in miniatura (tratto sottile, tratto spesso, tratto sottile, due fermate cerchiate) in Filo con bordo Grafite, poi il nome in Archivo largo. File: `docs/context/concept/logo-openaccessmap.svg`. Niente simbolo della sedia a rotelle.
- Video facoltativi (Remotion o registrazione della scena), ultimi nella linea di taglio.

---

## 8. Componenti

Le schede complete sono in `docs/componenti/` (indice: `docs/componenti/README.md`). Ogni scheda
ha scopo, anatomia, props (≤ 7), varianti sostituibili, stati, tastiera, lettore di schermo,
limiti dei contenuti ed esempio.

| Componente | Scheda |
|---|---|
| Button | `docs/componenti/button.md` |
| TextField | `docs/componenti/text-field.md` |
| AddressSearch | `docs/componenti/address-search.md` |
| FavouritePicker | `docs/componenti/favourite-picker.md` |
| TravelProfileControls | `docs/componenti/travel-profile-controls.md` |
| CalculateAction + WaitState | `docs/componenti/calculate-action.md` |
| RouteLine (Linea del percorso) | `docs/componenti/route-line.md` |
| ElementMarker | `docs/componenti/element-marker.md` |
| ElementList | `docs/componenti/element-list.md` |
| LegList | `docs/componenti/leg-list.md` |
| MapView | `docs/componenti/map-view.md` |
| ReduceMotionToggle | `docs/componenti/reduce-motion-toggle.md` |
| Alert / Notice | `docs/componenti/notice.md` |
| Stepper (Benvenuto) | `docs/componenti/stepper.md` |
| SiteHeader / SiteFooter | `docs/componenti/site-header-footer.md` |

Regole comuni (da `docs/ux.md` §7): bersagli ≥ 44 × 44 px; fuoco sempre visibile e mai coperto;
etichetta visibile su ogni controllo; «disabilitato» spiega sempre il motivo in testo vicino;
`role="status"` per attese e conferme, `role="alert"` solo per errori che bloccano il compito;
nessun messaggio a scomparsa temporizzata.

### 8.1 Linea del percorso (elemento firma)
Diagramma lineare del percorso, come una linea della metro, **in scala sui minuti reali**.

Anatomia:
1. **Tratto a piedi / in carrozzina**: filo sottile, nucleo 6 px Filo con bordo Grafite 2 px per lato (`--route-line-walk-width`, `--route-line-casing-width`).
2. **Tratto in mezzo**: filo spesso, nucleo 16 px con bordo Grafite 2 px per lato (`--route-line-transit-width`), con il **badge della linea** (Grafite, testo Bianco, raggio 4 px). Mai il colore di linea.
3. **Fermate**: cerchi Bianchi con contorno Grafite 4 px (raggio 9 px, proporzioni del logo) dove si sale e si scende; Partenza e Arrivo con il loro segnale (bersaglio, bandiera).
4. **Tacche**: segnali di ostacoli, facilitatori e servizi, **44 px visibili** nella Linea orizzontale, **in ordine** lungo il tratto, alla distanza in metri dalla partenza (proiezione degli elementi del ponte sulla polilinea).
5. **Nessun dislivello disegnato**, nessuna quota in centimetri: la linea è dritta.
6. **Linea verticale stile metro** sotto 768 px e nella colonna delle tappe: colonne orari (`--vline-time-col`), binario (`--vline-rail-col`) e testo; fermate 22 px (`--vline-stop-size`); Partenza e Arrivo 32 px (`--vline-terminal-size`); badge alti 28 px (`--badge-height`).

Semantica: è **un solo elenco ordinato `<ol>` a ogni larghezza** (orizzontale e verticale sono due disposizioni CSS dello stesso elenco, mai un SVG visibile con un elenco nascosto); ogni tratto, fermata e tacca è un elemento
dell'elenco navigabile da tastiera; ogni tacca apre la sua scheda. Nella copertina resta fissa e si
riempie capitolo per capitolo; con movimento ridotto è già completa. Il taglio in sezione resta
solo come illustrazione dichiarata del capitolo 1 (SVG, senza quote). Scheda: `docs/componenti/route-line.md`.

### 8.2 Mappa
- **Stile «gesso»**: fondo città Base, edifici Cartone (`fill-extrusion` in 3D), strade Bianche con bordo Cartone; raggio 0. Acqua, verde urbano e ferrovie non hanno ancora un colore approvato (punto aperto): finché non sono decisi si usano solo i colori di questa tabella.
- **Filo con casing**: il percorso è sempre Filo con bordo Grafite 2 px per lato (sulla mappa nucleo 4 px a piedi, 10 px in mezzo, derivati). Senza bordo il Filo non regge su Cartone (1,82:1).
- Tratti a piedi e in mezzo distinti per **spessore** oltre che per colore.
- **Segnali**: i tre segnali con alone Bianco 2 px, 32 px visibili, bersaglio ≥ 44 px. In sovrapposizione: priorità ostacoli > facilitatori > servizi, richiamo con linea al punto; Partenza e Arrivo (bersaglio, bandiera) mai coperti.
- **Attribuzione** sempre visibile: «© OpenStreetMap contributors» (ed Esri con il satellite), testo Grafite chiaro su Bianco (6,12:1).
- Fondo **Stradale / Satellite** e vista **2D / 3D** come gruppi di due pulsanti fuori dalla mappa.
- Ripiego folium: iframe con titolo «Mappa del percorso» e avviso che gli elementi sono anche in elenco.
- Scheda: `docs/componenti/map-view.md`.

---

## 9. Scrittura

Tono (da `docs/ux.md` §10): diretto, concreto, calmo. Frasi brevi, «tu». Il sistema parla in prima
persona solo negli esiti («Non ho trovato…»). Si dice cosa è successo e cosa fare; niente scuse
ripetute, punti esclamativi o battute. Si promette solo ciò che i dati sostengono.

Parole: **Percorso**, **Partenza / Arrivo**, **Tappa**, **Ostacolo**, **Facilitatore**,
**Servizio**, **Sedia a rotelle** (domanda) / **in carrozzina** (tappa), **Senza mezzi pubblici**,
**Velocità** in km/h con virgola («3,5 km/h»), **Preferito**, **Profilo**, **Esempio reale**.
Azioni: «Calcola il percorso», «Calcola un percorso», «Guarda un esempio reale», «Accedi», «Esci»,
«Registrati», «Cerca», «Annulla», «Riprova», «Mostra sulla mappa».

Da evitare: «Qualcosa è andato storto», «Ops», «Errore imprevisto» senza seguito;
«rivoluzionario», «intelligente», «smart», «senza barriere», «100% accessibile», «esperienza
unica»; «disabile» come sostantivo; nomi dei servizi interni (OTP, ORS, Nominatim) fuori dalla
pagina Il progetto; inglese nell'interfaccia; domande negative nelle caselle; «Clicca qui».

---

## 10. Cosa evitare

Dalla revisione contro i default (`docs/design.md` §1.4) e dalla critica (§1.5):
- Sfondo bianco caldo tipo carta con serif ad alto contrasto («lusso editoriale»): qui Gesso grigio freddo e grottesca larga.
- Profilo altimetrico con quote in cm: il backend non le dà; **nessun numero inventato**, nessun dislivello.
- Percorso verde: il verde è dei facilitatori; il filo è arancio segnale.
- Triangolo pieno rosso sul filo arancio: l'ostacolo è triangolo Bianco con bordo Rosso freno e alone Bianco.
- Facilitatore e servizio con la stessa forma (distinti solo dal colore, 1,24:1): cerchio e quadrato.
- Lettere «P» / «A» per Partenza e Arrivo («P» = parcheggio): bersaglio e bandiera.
- Cartelli ufficiali copiati o marchi ATM; fonti sbagliate (il triangolo bianco con bordo rosso è il segnale stradale di pericolo, non ISO 3864).
- Breakpoint diversi da 768, 1024, 1440 (es. 520, 600, 720, 900 dei mockup).
- Tratte metro colorate con il colore di linea: basta il badge.
- Inter o altri font «di default»; larghezze strette di Archivo; Archivo per il testo corrente.
- Slogan «Milano senza barriere»: si usa la frase del brief, verificabile.
- Segnaletica stradale come fonte di forme o somiglianza con la segnaletica ATM.
- Testo arancio, pulsanti arancio, decorazioni arancio.

Default «da stampino» rifiutati in generale:
- schede con ombra e angoli molto arrotondati; ombre d'interfaccia di qualsiasi livello;
- gradienti viola/blu, sfondo quasi nero con un accento acido, effetto vetro sfocato;
- occhielli maiuscoli spaziati sopra i titoli; parole evidenziate a colori nei titoli;
- icone in riquadri arrotondati colorati (kit SaaS); emoji come icone;
- griglie di tre «feature card» identiche; testo centrato ovunque;
- foto stock o persone generate; illustrazioni 3D generiche «a pastello»;
- spinner che ruotano senza testo; barre di avanzamento percentuali inventate;
- segnaposto usati come etichetta; pulsanti grigi disabilitati senza motivo;
- messaggi a scomparsa temporizzata; scroll guidato o «scroll-jacking» nelle pagine Operare.

---

## 11. Valori derivati

Valori non presenti in `docs/design.md`, ricavati in modo coerente dalla direzione e marcati
`[derivato]` in `tokens.css` e in `design-tokens.json`:

| Valore | Token | Da dove viene |
|---|---|---|
| Grafite medio `#3A4145` | `--oam-color-grafite-medio` | punto medio OKLCH fra Grafite e Grafite chiaro; passaggio del pulsante primario (Bianco 10,39:1) |
| Premuto primario = Grafite chiaro; passaggio/premuto chiari = Base/Cartone | `--color-action-active`, `--color-surface-*` | colori approvati riusati per gli stati |
| Interlinea titoli 1,1 (copertina) e 1,2 (H1-H3) | `--oam-line-height-*` | design.md fissa solo 1,55 per il testo |
| Spazio di sezione `clamp(48px, 8vw, 96px)`, margine pagina `clamp(16px, 4vw, 48px)` | `--space-section`, `--space-page-inline` | estremi presi dalla scala approvata |
| Larghezza massima 1440 px; breakpoint 768, 1024, 1440 | `--layout-max`, §4 | larghezze di prova di obiettivi.md |
| Altezza intestazione 64 px per `scroll-padding` | `--header-height` | WCAG 2.4.11 |
| Livelli z 0-50 con nome | `--z-*` | nessun valore in design.md |
| Bordo dei controlli 2 px; bordo di enfasi 4 px | `--border-width-control`, `--border-width-emphasis` | 2 px = bordo del filo approvato; 4 px = contorno fermate del logo |
| Linea del percorso: nucleo 6 / 16 px, bordo 2 px, fermata raggio 9 px | `--route-line-*` | proporzioni del logo (6/10 e 16/20) |
| Bordo Rosso freno del triangolo 3 px a 32 px | `--sign-obstacle-border-width` | leggibile a 32 px; da verificare sui pittogrammi rifatti |
| Linea verticale: colonne 4,25 / 2,75 rem, fermata 22 px; badge 28 px | `--vline-*`, `--badge-height` | valori del mockup v2 portati nei token (correzione 5) |
| Partenza/Arrivo nella Linea verticale 32 px | `--vline-terminal-size` | = dimensione minima dei segnali (il mockup usava 28 px) |
| Titolo del cartiglio `clamp(1.9rem, 2.7vw, 2.7rem)`; cartiglio largo `min(32rem, 42%)` | `--cover-title-size`, `--title-block-width` | valori del mockup v2 portati nei token (correzione 5) |
| Filo sulla mappa: 4 px a piedi, 10 px in mezzo | `--map-route-*-width` | scala ridotta del rapporto della Linea |
| Altezza minima mappa 20 rem | `--map-min-height` | area fissa al caricamento (ux §7.6) |
| Interruttore 52 × 28 px | `--switch-*` | dentro un bersaglio di 44 px |
| Stati disabilitati: fondo Base, testo Grafite chiaro, bordo Cartone | `--color-disabled-*` | colori approvati; testo comunque 4,97:1 |
| Badge linea e Partenza/Arrivo: Grafite con Bianco | `--badge-*`, `--sign-terminal-*` | stessa coppia dell'azione primaria |
| Link: Grafite sottolineato 1 px, 3 px al passaggio, distanza 0,2 em | `base.css` | design.md non definisce i link |
| Avvisi: errore su Rosa freno; conferma e informazione su Bianco con bordo sinistro Verde varco / Bordo | `--notice-*` | Rosa freno approvato solo come fondo avviso |
| Mappa: strade Bianche con bordo Cartone | `--color-map-road`, `--map-road-casing` | colori approvati; stile «gesso» da finire (§12) |
| Gutter 24 px, padding pulsanti 24 px, padding campi 12 px | `--grid-gutter`, `--button-padding-inline`, `--field-padding-inline` | dalla scala approvata |
| Indicatore d'attesa a tre segmenti della Linea; mini-Linea dello Stepper | schede `calculate-action.md`, `stepper.md` | elemento firma riusato, statico con movimento ridotto |
| Tratto minimo 44 px nella Linea del percorso | scheda `route-line.md` | bersaglio minimo delle tacche |
| Tipo di elemento sconosciuto: punto Grafite 12 px + etichetta, nessun segnale | scheda `element-marker.md` | «un ruolo, un segnale»: non si presta il segnale di un altro ruolo |
| Passaggio e selezione dei segnali: contorno Grafite fuori dall'alone | scheda `element-marker.md` | la forma non tocca mai il Grafite (Blu su Grafite 2,45:1) |
| Fuoco: alone Bianco anche fuori dall'anello | `base.css` | design.md dice «spazio Bianco 2 px», il mandato «alone»: entrambi applicati, così l'anello si vede anche su Grafite e satellite |

---

## 12. Punti aperti

1. **Colori della mappa oltre la palette**: acqua, verde urbano e ferrovie non hanno un colore approvato. Da decidere con la persona prima di scrivere lo stile MapLibre «gesso».
2. **Filo sul satellite**: il bordo Grafite regge su tutti i fondi chiari, ma su zone scure del satellite il contrasto non è garantito. Da verificare con foto reali; possibile soluzione senza colori nuovi: alone Bianco esterno al bordo Grafite solo sul satellite.
3. **Tacche vicine nella Linea del percorso**: con la scala in minuti più tacche possono cadere a meno di 44 px. Regola di raggruppamento da scegliere in costruzione (`docs/componenti/route-line.md`).
4. **Fuoco «spazio» o «alone»**: `base.css` applica entrambi (spazio Bianco 2 px fra controllo e anello, alone Bianco 2 px fuori dall'anello). Da confermare a vista sulla mappa e sul pulsante Grafite.
5. **Asse larghezza di Archivo**: fissato a 125% come nel logo; design.md indica 118-125. Da verificare con il file del carattere effettivamente caricato.

---

## 13. Verifica dei contrasti

Calcolo WCAG 2.x (luminanza relativa sRGB) eseguito da `ops/design_tokens_check.py`, che legge `tokens.css`, risolve
le catene `var()`, confronta il CSS con `docs/design-tokens.json` e controlla che componenti e
`base.css` non usino primitivi né colori scritti a mano. Soglie: testo 4,5:1; componenti e
grafica 3:1 (WCAG 1.4.3 e 1.4.11). Il JSON si confronta anche risolvendo ogni alias fino al
valore. Esito della versione 2.0.0: **54 coppie, 0 errori**. Rigenerare la tabella con
`python3 ops/design_tokens_check.py . --table` (esce con codice 1 se una verifica fallisce).

<!-- contrasti:inizio -->
| Uso | Primo piano | Fondo | Rapporto | Soglia | Esito |
|---|---|---|---|---|---|
| Testo principale su pagina | `--color-text` #1C2125 | `--color-bg` #F3F4F2 | 14.71:1 | testo ≥ 4.5 | passa |
| Testo su pannelli e campi | `--color-text` #1C2125 | `--color-surface` #FFFFFF | 16.23:1 | testo ≥ 4.5 | passa |
| Testo su fondo città, passaggio di controlli chiari | `--color-text` #1C2125 | `--color-surface-muted` #E6E8E6 | 13.18:1 | testo ≥ 4.5 | passa |
| Testo su controllo chiaro premuto | `--color-text` #1C2125 | `--color-surface-pressed` #AEB4B1 | 7.70:1 | testo ≥ 4.5 | passa |
| Testo negli avvisi | `--color-text` #1C2125 | `--color-danger-surface` #FCE9E3 | 13.84:1 | testo ≥ 4.5 | passa |
| Testo secondario su pagina | `--color-text-muted` #5B6368 | `--color-bg` #F3F4F2 | 5.55:1 | testo ≥ 4.5 | passa |
| Aiuto dei campi, segnaposto | `--color-text-muted` #5B6368 | `--color-surface` #FFFFFF | 6.12:1 | testo ≥ 4.5 | passa |
| Testo secondario su fondo città | `--color-text-muted` #5B6368 | `--color-surface-muted` #E6E8E6 | 4.97:1 | testo ≥ 4.5 | passa |
| Pulsante primario, riposo | `--color-on-action` #FFFFFF | `--color-action` #1C2125 | 16.23:1 | testo ≥ 4.5 | passa |
| Pulsante primario, passaggio | `--color-on-action` #FFFFFF | `--color-action-hover` #3A4145 | 10.39:1 | testo ≥ 4.5 | passa |
| Pulsante primario, premuto | `--color-on-action` #FFFFFF | `--color-action-active` #5B6368 | 6.12:1 | testo ≥ 4.5 | passa |
| Testo di errore su pagina | `--color-danger` #B8312F | `--color-bg` #F3F4F2 | 5.41:1 | testo ≥ 4.5 | passa |
| Errore di campo | `--color-danger` #B8312F | `--color-surface` #FFFFFF | 5.97:1 | testo ≥ 4.5 | passa |
| Titolo di avviso di errore | `--color-danger` #B8312F | `--color-danger-surface` #FCE9E3 | 5.09:1 | testo ≥ 4.5 | passa |
| Conferma su pagina | `--color-success` #1E7A4E | `--color-bg` #F3F4F2 | 4.82:1 | testo ≥ 4.5 | passa |
| Conferma su pannello | `--color-success` #1E7A4E | `--color-surface` #FFFFFF | 5.32:1 | testo ≥ 4.5 | passa |
| Testo disabilitato (esente, comunque leggibile) | `--color-disabled-text` #5B6368 | `--color-disabled-surface` #E6E8E6 | 4.97:1 | testo ≥ 4.5 | passa |
| Selezione del testo | `--color-selection-text` #FFFFFF | `--color-selection-bg` #1C2125 | 16.23:1 | testo ≥ 4.5 | passa |
| Attribuzione OSM/Esri | `--map-attribution-text` #5B6368 | `--map-attribution-bg` #FFFFFF | 6.12:1 | testo ≥ 4.5 | passa |
| Bordo campo/interruttore su pagina | `--color-border-control` #7A817E | `--color-bg` #F3F4F2 | 3.61:1 | non testo ≥ 3 | passa |
| Bordo campo su pannello | `--color-border-control` #7A817E | `--color-surface` #FFFFFF | 3.99:1 | non testo ≥ 3 | passa |
| Bordo campo, passaggio | `--color-border-control-hover` #5B6368 | `--color-surface` #FFFFFF | 6.12:1 | non testo ≥ 3 | passa |
| Bordo controllo su fondo città | `--color-border-control` #7A817E | `--color-surface-muted` #E6E8E6 | 3.24:1 | non testo ≥ 3 | passa |
| Anello di fuoco su pagina | `--color-focus` #1C2125 | `--color-bg` #F3F4F2 | 14.71:1 | non testo ≥ 3 | passa |
| Anello di fuoco su pannello | `--color-focus` #1C2125 | `--color-surface` #FFFFFF | 16.23:1 | non testo ≥ 3 | passa |
| Anello contro alone Bianco | `--color-focus` #1C2125 | `--color-focus-halo` #FFFFFF | 16.23:1 | non testo ≥ 3 | passa |
| Alone Bianco su pulsante Grafite / fondi scuri | `--color-focus-halo` #FFFFFF | `--color-action` #1C2125 | 16.23:1 | non testo ≥ 3 | passa |
| Filo contro il suo bordo | `--color-route` #E2531B | `--color-route-casing` #1C2125 | 4.24:1 | non testo ≥ 3 | passa |
| Bordo del filo su fondo città | `--color-route-casing` #1C2125 | `--color-map-land` #E6E8E6 | 13.18:1 | non testo ≥ 3 | passa |
| Bordo del filo su edifici Cartone | `--color-route-casing` #1C2125 | `--color-map-building` #AEB4B1 | 7.70:1 | non testo ≥ 3 | passa |
| Bordo del filo su strade | `--color-route-casing` #1C2125 | `--color-map-road` #FFFFFF | 16.23:1 | non testo ≥ 3 | passa |
| Linea del percorso su pagina | `--color-route-casing` #1C2125 | `--color-bg` #F3F4F2 | 14.71:1 | non testo ≥ 3 | passa |
| Linea del percorso su pannello | `--color-route-casing` #1C2125 | `--color-surface` #FFFFFF | 16.23:1 | non testo ≥ 3 | passa |
| Cerchio di fermata | `--color-stop-stroke` #1C2125 | `--color-stop-fill` #FFFFFF | 16.23:1 | non testo ≥ 3 | passa |
| Ostacolo: bordo Rosso freno contro alone Bianco | `--sign-obstacle-border` #B8312F | `--sign-halo` #FFFFFF | 5.97:1 | non testo ≥ 3 | passa |
| Ostacolo: bordo Rosso freno contro fondo Bianco | `--sign-obstacle-border` #B8312F | `--sign-obstacle-fill` #FFFFFF | 5.97:1 | non testo ≥ 3 | passa |
| Ostacolo: pittogramma Grafite su fondo Bianco | `--sign-obstacle-pictogram` #1C2125 | `--sign-obstacle-fill` #FFFFFF | 16.23:1 | non testo ≥ 3 | passa |
| Facilitatore: cerchio Verde varco contro alone | `--sign-facilitator` #1E7A4E | `--sign-halo` #FFFFFF | 5.32:1 | non testo ≥ 3 | passa |
| Servizio: quadrato Blu sosta contro alone | `--sign-service` #2D5BA8 | `--sign-halo` #FFFFFF | 6.62:1 | non testo ≥ 3 | passa |
| Pittogramma Bianco nel cerchio | `--sign-pictogram` #FFFFFF | `--sign-facilitator` #1E7A4E | 5.32:1 | non testo ≥ 3 | passa |
| Pittogramma Bianco nel quadrato | `--sign-pictogram` #FFFFFF | `--sign-service` #2D5BA8 | 6.62:1 | non testo ≥ 3 | passa |
| Alone Bianco sul Filo (segnale nella Linea e sulla mappa) | `--sign-halo` #FFFFFF | `--color-route` #E2531B | 3.83:1 | non testo ≥ 3 | passa |
| Alone Bianco sul bordo Grafite del filo | `--sign-halo` #FFFFFF | `--color-route-casing` #1C2125 | 16.23:1 | non testo ≥ 3 | passa |
| Partenza/Arrivo: pittogramma Bianco nel cerchio Grafite | `--sign-terminal-pictogram` #FFFFFF | `--sign-terminal-fill` #1C2125 | 16.23:1 | non testo ≥ 3 | passa |
| Partenza/Arrivo su fondo città | `--sign-terminal-fill` #1C2125 | `--color-map-land` #E6E8E6 | 13.18:1 | non testo ≥ 3 | passa |
| Partenza/Arrivo su edifici Cartone | `--sign-terminal-fill` #1C2125 | `--color-map-building` #AEB4B1 | 7.70:1 | non testo ≥ 3 | passa |
| Partenza/Arrivo sul Filo | `--sign-terminal-fill` #1C2125 | `--color-route` #E2531B | 4.24:1 | non testo ≥ 3 | passa |
| Badge della linea dei mezzi (testo) | `--badge-text` #FFFFFF | `--badge-bg` #1C2125 | 16.23:1 | testo ≥ 4.5 | passa |
| Bordo sinistro avviso di errore | `--color-danger` #B8312F | `--color-danger-surface` #FCE9E3 | 5.09:1 | non testo ≥ 3 | passa |
| Bordo sinistro conferma | `--color-success` #1E7A4E | `--color-surface` #FFFFFF | 5.32:1 | non testo ≥ 3 | passa |
| Interruttore spento | `--switch-thumb-off` #5B6368 | `--switch-track-off` #FFFFFF | 6.12:1 | non testo ≥ 3 | passa |
| Interruttore acceso | `--switch-thumb-on` #FFFFFF | `--switch-track-on` #1C2125 | 16.23:1 | non testo ≥ 3 | passa |
| Barra di scorrimento | `--color-scrollbar-thumb` #7A817E | `--color-scrollbar-track` #E6E8E6 | 3.24:1 | non testo ≥ 3 | passa |
| Caselle, radio, regolatore | `--color-accent-control` #1C2125 | `--color-surface` #FFFFFF | 16.23:1 | non testo ≥ 3 | passa |

Coppie informative (non ammesse come uso; spiegano bordo e alone obbligatori):

| Situazione | Primo piano | Fondo | Rapporto |
|---|---|---|---|
| Alone Bianco su edifici Cartone: il contorno esterno non porta contrasto; lo portano bordo rosso, cerchio e quadrato contro l'alone | `--sign-halo` #FFFFFF | `--color-map-building` #AEB4B1 | 2.11:1 |
| Alone Bianco su fondo città (come sopra) | `--sign-halo` #FFFFFF | `--color-map-land` #E6E8E6 | 1.23:1 |
| Filo senza bordo su Cartone: vietato, da qui il bordo obbligatorio | `--color-route` #E2531B | `--color-map-building` #AEB4B1 | 1.82:1 |
| Filo senza bordo su fondo città | `--color-route` #E2531B | `--color-map-land` #E6E8E6 | 3.11:1 |
| Cerchio senza alone su Cartone: vietato, da qui l'alone | `--sign-facilitator` #1E7A4E | `--color-map-building` #AEB4B1 | 2.52:1 |
| Bordo rosso senza alone su Cartone | `--sign-obstacle-border` #B8312F | `--color-map-building` #AEB4B1 | 2.83:1 |
| Verde contro Blu: per questo forme diverse (cerchio e quadrato) | `--sign-facilitator` #1E7A4E | `--sign-service` #2D5BA8 | 1.24:1 |
| Blu sosta contro Grafite: per questo il contorno di selezione sta fuori dall'alone | `--sign-service` #2D5BA8 | `--color-route-casing` #1C2125 | 2.45:1 |
| Verde varco su fondo città: testo vietato | `--color-success` #1E7A4E | `--color-surface-muted` #E6E8E6 | 4.32:1 |
| Testo secondario su Cartone: vietato | `--color-text-muted` #5B6368 | `--color-surface-pressed` #AEB4B1 | 2.91:1 |
| Bordo disabilitato (esente, 1.4.11) | `--color-disabled-border` #AEB4B1 | `--color-surface` #FFFFFF | 2.11:1 |
<!-- contrasti:fine -->
