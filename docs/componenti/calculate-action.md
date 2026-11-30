# CalculateAction + WaitState

**Scopo**: inviare il calcolo del percorso e mostrare l'attesa (3-6 s osservati, fino a 3 minuti
se il servizio dei mezzi non è pronto). **Non usarlo** per altri invii (usa Button con `busyLabel`).

**Anatomia**: Button primary «Calcola il percorso» · motivo della disabilitazione · zona di attesa
(testo + indicatore statico) · «Annulla» (Button secondary, dopo 15 s) · Notice di esito.

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `missing` | `"origin" \| "destination" \| null` | `null` |
| `onCalculate` | funzione che restituisce una promessa annullabile | — |
| `onCancel` | funzione | — |
| `status` | `"ready" \| "sending" \| "waiting" \| "slow" \| "cancelled" \| "error"` | `"ready"` |
| `error` | messaggio §8 di ux.md | nessuno |

## Stati (ux §7.5)
| Stato | Cosa vede l'utente | Annuncio |
|---|---|---|
| disabilitato | pulsante non attivo + «Manca l'arrivo» (o «Manca la partenza») | — |
| pronto | pulsante attivo (riposo, passaggio, fuoco, premuto di Button primary) | — |
| invio, 0-400 ms | nessun cambiamento oltre il pulsante premuto (evita lampi) | — |
| attesa, > 400 ms | «Calcolo il percorso…» con indicatore; modulo in sola lettura e visibile | «Calcolo il percorso, attendi.» (`status`) |
| attesa, > 15 s | «Ci vuole più del solito: il servizio dei mezzi potrebbe essere in avvio. Puoi aspettare o annullare.» + «Annulla» | annunciato una volta |
| annullato | «Calcolo annullato. I dati sono ancora nel modulo.» | cortese (`status`) |
| successo | si apre il Risultato; fuoco sul titolo del risultato | «Percorso pronto.» |
| errore | messaggio §8 sopra il modulo (Notice errore), fuoco sul messaggio; modulo compilato | `alert` |

Indicatore [derivato]: tre segmenti della Linea del percorso che si riempiono in sequenza (240 ms); con
movimento ridotto è **statico** (solo testo). **Nessuna barra percentuale**: il backend non
fornisce avanzamento.

## Tastiera e lettore di schermo
«Annulla» raggiungibile con Tab appena compare (non riceve il fuoco da solo). Il pulsante resta nel
Tab anche disabilitato (`aria-disabled`) e il motivo è collegato con `aria-describedby`.

## Token
`--button-*`, `--notice-*`, `--motion-duration-panel`.

## Esempio
```tsx
<CalculateAction missing={!arrivo ? "destination" : null} status={stato}
                 onCalculate={planRoute} onCancel={annulla} />
```
