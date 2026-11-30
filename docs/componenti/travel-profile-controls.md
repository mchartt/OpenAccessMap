# TravelProfileControls («Come ti muovi»)

**Scopo**: impostare sedia a rotelle, mezzi pubblici e velocità; facoltativamente scegliere o
salvare un profilo (S5). Valori salvati nel dispositivo. **Non usarlo** per il tipo di difficoltà
(sta nella registrazione).

**Anatomia**: selettore «Profilo» (facoltativo, sopra) · gruppo radio «Ti sposti in sedia a
rotelle?» (Sì / No) · gruppo radio «Mezzi pubblici» («Usa anche i mezzi» / «Senza mezzi
pubblici») · regolatore «Velocità» con pulsanti − e + e valore scritto · «Salva questi parametri
come profilo».

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `wheelchair` | `boolean` | valore del dispositivo, altrimenti `true` |
| `usesTransit` | `boolean` (l'adattatore lo traduce in `on_foot`) | `true` |
| `speedKmh` | numero 0,5-10, passo 0,5 | valore del dispositivo, altrimenti 5 |
| `onChange` | funzione `{wheelchair, usesTransit, speedKmh}` | — |
| `profiles` | elenco (massimo 3) | `[]` |
| `onSaveProfile` | funzione | — |
| `readOnly` | `boolean` (durante il calcolo) | `false` |

## Varianti
`compact` non esiste: in Pianifica e nel Benvenuto (passi 1-3, uno per passo) i controlli sono gli
stessi, cambia solo la composizione.

## Stati
| Stato | Comportamento |
|---|---|
| riposo | valori del dispositivo o predefiniti |
| passaggio | bordo Grafite chiaro sulle opzioni |
| fuoco | anello su ogni controllo |
| premuto | pulsanti − / + come Button secondary |
| disabilitato | agli estremi − (a 0,5) o + (a 10) disabilitato, con il valore scritto che spiega il limite; tutto in sola lettura durante il calcolo |
| successo | profilo scelto: compila i tre valori e annuncia «Profilo «Con Anna» applicato» [testo nuovo] (`status`) |
| errore | oltre il 3° profilo: salvataggio bloccato con motivo «Puoi salvare al massimo 3 profili» [testo nuovo] |
| vuoto / caricamento | n/a: tutto locale |

## Tastiera e lettore di schermo
Radio con frecce. Regolatore (`role="slider"` o `<input type="range">`): frecce ±0,5, Home = 0,5,
Fine = 10; `aria-valuetext="3,5 chilometri orari"`; pulsanti − e + come alternativa al
trascinamento (WCAG 2.5.7), con nome «Diminuisci velocità» / «Aumenta velocità» [testo nuovo]. Valore sempre
scritto «3,5 km/h» con virgola, cifre tabulari.

## Contenuti
Domande in positivo, mai negative. Riepilogo: «In sedia a rotelle · Con i mezzi pubblici · 3,5 km/h».

## Token
`--field-*`, `--button-secondary-*`, `--color-accent-control`, `--target-min`.

## Esempio
```tsx
<TravelProfileControls wheelchair={true} usesTransit={true} speedKmh={5} onChange={setParametri} />
```
