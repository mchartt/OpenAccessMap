# RouteLine (Linea del percorso, elemento firma)

**Scopo**: leggere il percorso intero in una riga, come una linea della metro, in scala sui minuti
reali, con ostacoli, facilitatori e servizi in ordine lungo i tratti. **Non usarlo** come mappa né
per mostrare dislivelli o quote (il backend non le fornisce).

## Anatomia
1. **Tratto a piedi / in carrozzina**: nucleo Filo 6 px, bordo Grafite 2 px per lato.
2. **Tratto in mezzo**: nucleo Filo 16 px, bordo Grafite 2 px per lato, **badge della linea**
   (fondo Grafite, testo Bianco, raggio 4 px, altezza 28 px `--badge-height`, es. «M1», «Tram 9»).
   Mai il colore di linea.
3. **Fermate**: cerchio Bianco raggio 9 px con contorno Grafite 4 px dove si sale e si scende.
4. **Partenza e arrivo**: cerchio Grafite con pittogramma Bianco, **bersaglio** per Partenza e **bandiera** per Arrivo; mai le lettere «P» / «A» («P» = parcheggio).
5. **Tacche**: segnali ElementMarker (ostacolo = triangolo Bianco con bordo Rosso freno; facilitatore
   = cerchio Verde varco; servizio = quadrato Blu sosta; tutti con alone Bianco 2 px) sopra il tratto,
   alla distanza in metri dalla partenza (proiezione degli elementi del ponte sulla polilinea),
   **44 px visibili** nella Linea orizzontale (`--route-line-sign-size` = `--sign-size-line`).
6. **Etichette** sotto la linea: orari (cifre tabulari) alle fermate, durata dei tratti.
**Nessun dislivello**: la linea è dritta (orizzontale o verticale); nessuna quota in centimetri.

Lunghezza dei tratti proporzionale ai minuti; [derivato] un tratto non scende sotto 44 px di lunghezza perché
la sua tacca resti selezionabile. Da 768 px in su la Linea è orizzontale; sotto 768 px è
verticale (sezione seguente). Stesso elenco, stesso contratto.

## Linea verticale stile metro
Su telefono (sotto 768 px) e nella colonna delle tappe la stessa Linea si dispone **in verticale**,
come uno schema della metro. Tre colonne: orari (`--vline-time-col`, 4,25 rem, cifre tabulari,
allineati a destra) · binario (`--vline-rail-col`, 2,75 rem: filo sottile o spesso con bordo
Grafite, fermate cerchio Bianco 22 px con contorno Grafite 4 px `--vline-stop-size`,
`--vline-stop-stroke`; Partenza e Arrivo cerchio Grafite 32 px con pittogramma
`--vline-terminal-size`) · testo (badge, nome della fermata, segnali 32 px con etichetta).
**Un solo `<ol>` semantico a ogni larghezza** (correzione 2 della revisione): orizzontale e
verticale sono due disposizioni CSS dello stesso elenco, mai un SVG visibile più un elenco nascosto.

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `legs` | tappe `{mode, lineName, start, end, durationS, distanceM}` | obbligatorio |
| `elements` | elementi `{type, category, name, legIndex, distanceFromStartM}` | `[]` |
| `selected` | id di tappa o elemento | nessuno |
| `onSelect` | funzione (apre la scheda, la mappa inquadra) | — |
| `progress` | 0-1, quanta linea è disegnata (solo copertina) | `1` |
| `mobilityLabel` | `"In carrozzina" \| "A piedi"` | dal parametro sedia a rotelle |

## Varianti
`result` (sotto la mappa del risultato) e `cover` (fissa nella copertina, si riempie capitolo per
capitolo con `progress`). Stesso contratto: con movimento ridotto `progress` è sempre 1.

## Stati
| Stato | Comportamento |
|---|---|
| riposo | linea completa |
| passaggio su tacca / tratto | contorno Grafite 2 px in più, fuori dall'alone Bianco; il cursore mostra il nome |
| fuoco | anello di fuoco attorno alla tacca o al tratto |
| premuto / selezionato | tacca o tratto selezionato con `aria-current="true"`, etichetta in grassetto; si apre la scheda; la mappa inquadra (istantaneo con movimento ridotto) |
| vuoto | se non ci sono elementi: solo tratti e fermate, e sotto «Nessun ostacolo segnalato lungo i tratti a piedi. I dati vengono da OpenStreetMap e possono essere incompleti.» |
| caricamento | n/a: arriva con il risultato |
| errore | dati degli elementi non estraibili: linea senza tacche e «Ostacoli e stazioni sono visibili solo sulla mappa, toccando i simboli.» [FASE 4] |
| disabilitato | n/a |

## Tastiera e lettore di schermo
È un **elenco ordinato `<ol>`** con nome («Linea del percorso, da … a …» [testo nuovo]). Ogni tratto, fermata
e tacca è un `<li>` con un pulsante: Tab passa fra i pulsanti in ordine di viaggio; Invio o Spazio
apre la scheda. Nome di ogni voce come frase: «Ostacolo: bordo marciapiede, a 320 m dalla
partenza, nel tratto a piedi 1». Le sole parti grafiche (filo, cerchi) sono `aria-hidden`; tutto il contenuto è nel testo
delle voci.

## Contenuti
Badge ≤ 8 caratteri; nomi delle fermate abbreviati sotto la linea, completi nel nome accessibile.

## Token
`--route-line-*`, `--vline-*`, `--badge-*`, `--sign-*`.

## Punto aperto
Più tacche nello stesso tratto possono cadere a meno di 44 px l'una dall'altra (scala in minuti).
La regola di raggruppamento (tacca «+3» che apre un elenco, oppure scala minima per tratto) non è
decisa: va scelta con la persona in costruzione, senza spostare le tacche dall'ordine reale.

## Esempio
```tsx
<RouteLine legs={tappe} elements={elementi} selected={scelto} onSelect={seleziona} />
```
