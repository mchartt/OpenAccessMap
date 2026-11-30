# ReduceMotionToggle («Riduci effetti»)

**Scopo**: ridurre il movimento del sito senza ricaricare; si salva nel dispositivo. Scrive
`data-motion="reduce"` o `data-motion="full"` sulla radice (letti da `tokens.css`, `base.css`,
GSAP e MapLibre). **Non usarlo** per altre preferenze.

**Anatomia**: etichetta «Riduci effetti» · interruttore (52 × 28 px dentro un bersaglio 44 px,
raggio 4 px) · stato a parole («attivo» / «non attivo») · motivo quando bloccato.

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `variant` | `"nav" \| "page"` | `"nav"` |
| `checked` | `boolean` | segue `prefers-reduced-motion` |
| `systemRequestsReduce` | `boolean` | da `matchMedia` |
| `allowOverride` | `boolean` (vero solo nella pagina Accessibilità) | `false` |
| `onChange` | funzione | — |

## Varianti
`nav` (nella navigazione) e `page` (pagina Accessibilità, permette di disattivare anche quando lo
chiede il sistema, con una conferma che avvisa del movimento). Stesso contratto.

## Stati
| Stato | Aspetto |
|---|---|
| spento | binario Bianco con bordo Bordo, cursore Grafite chiaro a sinistra; «Riduci effetti: non attivo» |
| acceso | binario Grafite, cursore Bianco a destra; «Riduci effetti: attivo» |
| passaggio | bordo Grafite chiaro |
| fuoco | anello di fuoco |
| disabilitato (bloccato) | acceso con il motivo «Attivo perché lo chiede il tuo dispositivo» (variante `nav`) [ASSUNZIONE] |
| successo | annuncio «Effetti ridotti» (`status`) |

Lo spostamento del cursore usa `--motion-duration-state`; con movimento ridotto è istantaneo.

## Tastiera e lettore di schermo
`role="switch"` con `aria-checked`; Spazio lo cambia; il motivo è collegato con `aria-describedby`.

## Token
`--switch-*`.

## Esempio
```tsx
<ReduceMotionToggle variant="nav" />
```
