# LegList (elenco tappe)

**Scopo**: le tappe del percorso nell'ordine del viaggio, ciascuna leggibile come frase. Fonte:
`resultData[]` con `mode`, `distance` (m), `start_name`, `end_name`, `start_time`, `end_time`,
`duration` (s), `line_name`. **Non usarlo** per gli elementi (ElementList).

**Anatomia**: `<ol>`; ogni tappa: segno del modo (filo sottile o spesso, come nella Linea) · tipo
in parole · badge della linea · «da → a» · orario «16:35-16:52» · durata «17 min» · distanza per i
tratti senza mezzi («850 m», «1,2 km») · «Mostra sulla mappa».

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `legs` | tappe del dominio | obbligatorio |
| `mobilityLabel` | `"In carrozzina" \| "A piedi"` | dal parametro sedia a rotelle |
| `selected` | indice | nessuno |
| `onSelect` | funzione | — |

## Regole dei testi
Tipo: «In carrozzina» o «A piedi»; «Autobus», «Tram», «Metropolitana», «Treno». Un tipo non
riconosciuto si mostra con il valore grezzo [ASSUNZIONE]. «Origin» e «Destination» diventano
«Partenza» e «Arrivo». Durata in minuti arrotondati («17 min», mai «17:12 min»). Cifre tabulari.

## Stati
| Stato | Comportamento |
|---|---|
| successo | tappe in ordine di viaggio |
| vuoto | «Il percorso non ha tappe da mostrare.» [ASSUNZIONE] |
| selezionato | `aria-current="step"`, bordo sinistro Grafite 4 px, fondo Bianco; la mappa inquadra (senza volo con movimento ridotto) |
| passaggio / fuoco / premuto | del pulsante «Mostra sulla mappa» |
| caricamento / errore / disabilitato | n/a: arriva con il risultato; senza risultato vale l'errore del calcolo |

## Tastiera e lettore di schermo
Elenco ordinato; ogni tappa letta come frase: «Tram 9, da Porta Genova a Duomo, 16:35-16:52, 17
minuti». Pulsante «Mostra sulla mappa» con nome completo («Mostra sulla mappa la tappa 2» [testo nuovo]).

## Token
`--route-line-*` (segno del modo), `--panel-*`.

## Esempio
```tsx
<LegList legs={tappe} mobilityLabel="In carrozzina" onSelect={inquadra} />
```
