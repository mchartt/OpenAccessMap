# TextField

**Scopo**: inserire un testo breve con etichetta, aiuto ed errore. **Non usarlo** per la ricerca di
indirizzi (usa AddressSearch) né per scelte fra valori noti (radio, select).

**Anatomia**: etichetta (Atkinson 600, sopra) · campo (48 px, fondo Bianco, bordo 2 px Bordo,
raggio 4 px) · aiuto (Grafite chiaro, sotto) · errore (Rosso freno con icona, sotto) · azione
facoltativa nel campo («Mostra password»).

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `label` | `string` | obbligatoria |
| `name` | `string` | obbligatoria |
| `type` | `"text" \| "email" \| "password" \| "search"` | `"text"` |
| `autocomplete` | `string` (es. `username`, `current-password`, `new-password`) | — |
| `help` | `string` | nessuno |
| `error` | `string` | nessuno |
| `required` | `boolean` | `false` |

## Varianti
Un solo aspetto; `type="password"` aggiunge «Mostra password» (pulsante quiet, `aria-pressed`).
Incolla sempre permesso (WCAG 3.3.8).

## Stati
| Stato | Aspetto |
|---|---|
| vuoto | etichetta + aiuto; il segnaposto non sostituisce l'etichetta |
| passaggio | bordo Grafite chiaro |
| fuoco | anello di fuoco |
| sola lettura | fondo Base, `readonly` (durante il calcolo) |
| disabilitato | fondo Base, testo Grafite chiaro, motivo in testo |
| errore | bordo Rosso freno, messaggio sotto con icona, `aria-invalid="true"` |
| successo | nessun segno verde sul campo: la conferma è del modulo |

Validazione quando si lascia il campo e all'invio, mai a ogni tasto (ux §7.10).

## Tastiera e lettore di schermo
`<label for>` esplicito; aiuto ed errore collegati con `aria-describedby` (errore prima
dell'aiuto); `required` dichiarato e «(facoltativo)» scritto per i campi non obbligatori.

## Contenuti
Etichetta ≤ 40 caratteri; errore = cosa correggere («Scrivi almeno 3 caratteri»), mai solo «Campo non valido».

## Token
`--field-*`.

## Esempio
```astro
<TextField label="Username" name="username" autocomplete="username"
           help="Da 3 a 30 caratteri" error={errori.username} required />
```
