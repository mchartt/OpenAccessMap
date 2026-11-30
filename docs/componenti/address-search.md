# AddressSearch (Partenza, Arrivo)

**Scopo**: trovare un indirizzo a Milano con `GET /api/geocode?q=` (massimo 5 risultati in Italia
`{label, lat, lon}`) e sceglierne uno. **Non usarlo** per testo libero non geografico.

**Anatomia**: etichetta («Partenza» / «Arrivo») · campo testo · pulsante «Cerca» (secondary) ·
esempio sotto il campo · zona di stato («Cerco…») · elenco risultati (≤ 5 opzioni, alcune con
etichetta «fuori area») · conferma della scelta con «Cambia».

**Ricerca solo su Invio o «Cerca»**: nessuna ricerca automatica mentre si scrive (policy
Nominatim), richieste distanziate di almeno 1 s.

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `role` | `"origin" \| "destination"` (decide l'etichetta) | obbligatorio |
| `value` | luogo scelto `{label, lat, lon}` o `null` | `null` |
| `onSelect` | funzione | — |
| `geocoder` | porta `Geocoder` (servizi, Strategy) | facciata |
| `isInArea` | funzione luogo → booleano | confine di Milano [ASSUNZIONE: ricavato in fase 4] |
| `readOnly` | `boolean` (durante il calcolo) | `false` |

## Stati (ux §7.1)
| Stato | Cosa vede l'utente |
|---|---|
| vuoto | etichetta e sotto: «Via e numero civico, es. Piazza Leonardo da Vinci 32». Pulsante «Cerca» |
| scrittura | sotto 3 caratteri «Cerca» è disabilitato con «Scrivi almeno 3 caratteri» |
| caricamento | «Cerco…» vicino al campo; «Cerca» disabilitato |
| ritento | due nuovi tentativi automatici sul 500, distanziati di almeno 1 s, con «Cerco…» visibile |
| risultati | elenco di massimo 5 suggerimenti; annuncio «4 indirizzi trovati». Quelli fuori dall'area di Milano hanno l'etichetta «fuori area» e non si possono scegliere (testo Grafite chiaro, nessun colore d'errore) |
| tutti fuori area | «Gli indirizzi trovati sono fuori dall'area di Milano. OpenAccessMap calcola percorsi solo a Milano.» |
| nessun risultato | «Nessun indirizzo trovato. Prova con via e numero civico, es. «Piazza Leonardo da Vinci 32»» |
| errore | dopo 2 ritenti: «Ricerca non disponibile, riprova tra poco» + «Riprova»; si può usare un preferito |
| scelto (successo) | «Partenza: Piazza Leonardo da Vinci 32, Milano» (abbreviato, completo nel dettaglio); punto sull'anteprima; «Cambia» riapre il campo con il testo |
| disabilitato | durante il calcolo: sola lettura |
| passaggio / fuoco / premuto | dei controlli interni (TextField, Button); opzione attiva con fondo Base e bordo sinistro Grafite 4 px |

## Tastiera e lettore di schermo
Schema **combobox ARIA**: l'elenco si apre solo dopo la ricerca; il fuoco resta nel campo;
`aria-activedescendant` sull'opzione attiva. Invio nel campo = cerca; frecce su/giù = muove fra
le opzioni; Invio = sceglie; Esc = chiude e torna al campo. Le opzioni fuori area hanno
`aria-disabled="true"` e «fuori area» nel nome accessibile. Numero dei risultati, «Cerco…» ed
esiti in una regione `role="status"`. Nessuna animazione d'apertura dell'elenco.

## Contenuti
Etichette dei risultati abbreviate a una riga, testo completo nel nome accessibile. Mai il nome
del servizio di geocodifica nei messaggi.

## Token
`--field-*`, `--button-*`, `--color-surface-muted` (opzione attiva), `--color-text-muted` (fuori area).

## Esempio
```tsx
<AddressSearch role="origin" value={partenza} onSelect={setPartenza} />
```
