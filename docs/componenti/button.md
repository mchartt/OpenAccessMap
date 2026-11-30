# Button

**Scopo**: avviare un'azione. **Non usarlo** per andare a un'altra pagina (usa un link `<a>`,
anche se ha l'aspetto di pulsante tramite la stessa classe) né per scelte fra opzioni (usa radio o
gruppi di pulsanti con `aria-pressed`).

**Anatomia**: contenitore (altezza 48 px, raggio 4 px, bordo 2 px) · icona Lucide facoltativa (20 px, a sinistra) · etichetta (Atkinson 700).

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `variant` | `"primary" \| "secondary" \| "quiet"` | `"primary"` |
| `label` | `string` (etichetta visibile) | obbligatoria |
| `icon` | nome icona Lucide | nessuna |
| `type` | `"button" \| "submit"` | `"button"` |
| `disabledReason` | `string`: se presente il pulsante è disabilitato e il motivo è scritto accanto | nessuno |
| `busyLabel` | `string`: se presente, stato di caricamento con questo testo | nessuno |
| `onPress` | funzione | — |

## Varianti (stesso contratto)
| Variante | Riposo | Passaggio | Premuto |
|---|---|---|---|
| primary | fondo Grafite, testo Bianco | Grafite medio | Grafite chiaro |
| secondary | fondo Bianco, bordo Bordo, testo Grafite | fondo Base, bordo Grafite chiaro | fondo Cartone |
| quiet | senza fondo, testo Grafite sottolineato | fondo Base | fondo Cartone |
Una sola azione primaria per vista. Mai pulsanti arancio.

## Stati
| Stato | Aspetto e comportamento |
|---|---|
| riposo | come sopra |
| passaggio | cambio di fondo in 160 ms |
| fuoco | anello di fuoco di `base.css` |
| premuto | colore «premuto» |
| disabilitato | fondo Base, testo Grafite chiaro (4,97:1), bordo Cartone; `aria-disabled="true"` (resta nel Tab) e motivo in testo vicino, collegato con `aria-describedby` |
| caricamento | etichetta sostituita da `busyLabel` (es. «Accesso in corso…»); `aria-disabled="true"`; nessuna icona che ruota senza testo |
| errore / successo | non sono del pulsante: li mostra un Notice vicino |

## Tastiera e lettore di schermo
Invio e Spazio attivano. Nome accessibile = etichetta visibile (WCAG 2.5.3). Con sola icona
(solo comandi di mappa): `aria-label` in italiano e bersaglio 44 × 44 px.

## Contenuti
Etichetta: verbo all'infinito o imperativo, ≤ 30 caratteri («Calcola il percorso»). Testo lungo va
a capo, il pulsante cresce in altezza; mai troncato.

## Token
`--button-*` (altezza, padding, raggio, colori per variante e stato).

## Esempio
```astro
<Button variant="primary" type="submit" label="Calcola il percorso"
        disabledReason={!arrivo ? "Manca l'arrivo" : undefined} />
```
