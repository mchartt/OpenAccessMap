# ElementList (stazioni, ostacoli, facilitatori, servizi)

**Scopo**: elencare gli elementi presenti sul percorso finale, raggruppati e contati. **Non usarlo**
per ostacoli evitati (non osservabili dal ponte, W6: non si mostrano).

**Anatomia**: gruppi con titolo `h3` e numero («Stazioni (2)», «Ostacoli (5)», «Facilitatori
(3)», «Servizi lungo il percorso (4)») · filtro per categoria (caselle) [ASSUNZIONE] · voci: forma
(ElementMarker 28 px) + nome + categoria + descrizione + «Mostra sulla mappa» + «Apri in Street
View (nuova scheda)».

Ordine: fermate di salita e discesa per prime («Sali a …», «Scendi a …») con la nota «Stato
dell'ascensore non disponibile» finché il bug n. 6 del backend non è corretto, e la spiegazione che
le fermate non accessibili sono comunque evitate nel calcolo.

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `stations` | fermate | `[]` |
| `elements` | elementi con tipo e categoria | `[]` |
| `extractable` | `boolean` (falso con il ripiego) | `true` |
| `filter` | categorie attive | tutte |
| `onFilterChange` | funzione | — |
| `onShowOnMap` | funzione | — |

## Stati
| Stato | Comportamento |
|---|---|
| vuoto | «Nessun ostacolo segnalato lungo i tratti a piedi. I dati vengono da OpenStreetMap e possono essere incompleti.» |
| successo | gruppi con conteggio |
| errore (dati non estraibili) | «Ostacoli e stazioni sono visibili solo sulla mappa, toccando i simboli.» [FASE 4] |
| disabilitato | filtro di una categoria senza elementi: casella con conteggio 0 |
| caricamento | n/a: arriva con il risultato [FASE 4] |
| passaggio / fuoco / premuto | dei pulsanti e link interni |

## Tastiera e lettore di schermo
Gruppi con titolo `h3`; elenco `<ul>` per gruppo. Link Street View con «(nuova scheda)» nel testo.
Cambiando il filtro il conteggio si aggiorna e si annuncia (`status`: «Ostacoli: 3 su 5» [testo nuovo]).

## Contenuti
Descrizione fino a 200 caratteri, poi «Mostra tutto» [testo nuovo]. Stato della stazione: solo «Stato
dell'ascensore non disponibile» oggi; «accessibile» / «accessibilità non garantita» con fonte (dati
ATM) solo quando il backend lo fornirà.

## Token
`--marker-*`, `--panel-*`, `--color-text-muted`.

## Esempio
```tsx
<ElementList stations={fermate} elements={elementi} onShowOnMap={inquadra} />
```
