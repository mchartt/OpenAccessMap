# FavouritePicker (e «Salva come preferito»)

**Scopo**: scegliere un preferito come partenza o arrivo; salvare l'indirizzo cercato come nuovo
preferito durante un calcolo. Preferiti letti con la pagina `/dashboard`; nessuna modifica o
eliminazione; nome unico per utente. **Non usarlo** in modalità esempio (non esiste).

**Anatomia**: gruppo con nome («Preferiti») e opzioni per nome · casella «Salva come preferito» ·
campo «Nome del preferito» (solo con casella spuntata) · avviso permanente.

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `favourites` | elenco `{label, lat, lon}` | `[]` |
| `selected` | nome o `null` | `null` |
| `onSelect` | funzione | — |
| `canSave` | `boolean` (falso se il punto è già un preferito o in modalità esempio) | `true` |
| `saveName` | `string` | `""` |
| `onSaveChange` | funzione `{save, name}` | — |

## Varianti
Elenco breve (≤ 6): gruppo di radio. Elenco lungo: `<select>` nativo con etichetta. Stesso contratto.

## Stati (ux §7.2)
| Stato | Comportamento |
|---|---|
| vuoto | «Non hai ancora preferiti. Cerca un indirizzo e spunta «Salva come preferito» prima di calcolare.» |
| elenco | scelta per nome; il preferito scelto compare sull'anteprima |
| caricamento | nessuno stato separato: arrivano con la pagina [FASE 4] |
| salva: nome | campo «Nome del preferito», obbligatorio, solo con casella spuntata |
| avviso | sotto la casella, sempre visibile quando spuntata: «Resterà nei preferiti: per ora non si può eliminare.» (Notice informativo) |
| errore (nome duplicato) | prima dell'invio: «Hai già un preferito chiamato «Casa». Scegli un altro nome.» Nomi uguali a meno di maiuscole: avviso non bloccante «Esiste già «casa»» [ASSUNZIONE] |
| errore (preferito non più disponibile) | messaggio di campo, si sceglie un altro punto |
| successo | dopo rilettura di `GET /dashboard`, solo se il nome è nell'elenco: ««Duomo» è stato salvato nei preferiti.» (`status`) e la casella si toglie; altrimenti resta spuntata |
| disabilitato | casella assente con preferito come punto e in modalità esempio; sola lettura durante il calcolo |
| passaggio / fuoco / premuto | dei controlli nativi (radio, casella con `accent-color` Grafite) |

## Tastiera e lettore di schermo
Gruppo `fieldset`/`legend` («Preferiti»); radio con frecce. Casella e campo nome in ordine
naturale; l'avviso è collegato con `aria-describedby`.

## Contenuti
Nomi dei preferiti fino a 40 caratteri visibili, poi a capo (mai troncati senza nome completo).

## Token
`--field-*`, `--color-accent-control`, `--notice-*`.

## Esempio
```tsx
<FavouritePicker favourites={preferiti} selected={scelto} onSelect={setScelto}
                 canSave={!scelto} saveName={nome} onSaveChange={setSalva} />
```
