# Stepper (Benvenuto, percorso guidato)

**Scopo**: guidare in **al massimo 4 passi** la prima impostazione (sedia a rotelle, mezzi,
velocità, riepilogo con «Riduci effetti»). Valori salvati nel dispositivo. **Non usarlo** per
moduli lunghi o con invio al server.

**Anatomia**: indicatore «Passo N di 4» in testo (più [derivato] una Linea del percorso in miniatura con N
fermate piene, decorativa e `aria-hidden`) · titolo del passo (domanda, H1) · controllo · testo
d'aiuto · «Indietro» (secondary), «Avanti» (primary), «Salta» (quiet).

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `steps` | elenco di passi `{title, help, content}` (massimo 4) | obbligatorio |
| `current` | indice | `0` |
| `onNext` / `onBack` | funzioni | — |
| `onSkip` | funzione (porta a Pianifica con i predefiniti del backend) | — |
| `finalLabel` | `string` | «Pianifica un percorso» |

## Passi (ux §6)
1. «Ti sposti in sedia a rotelle?» — «Sì» / «No»; aiuto: «Con «Sì» evitiamo mezzi e fermate non accessibili e ti mostriamo gli ostacoli lungo i tratti a piedi.»
2. «Vuoi usare i mezzi pubblici?» — «Sì, anche i mezzi» / «No, solo senza mezzi»; aiuto: «Senza mezzi il percorso è tutto a piedi o in carrozzina.»
3. «A che velocità ti muovi?» — regolatore 0,5-10 km/h, passi 0,5; aiuto: «Serve a calcolare orari e durata. Se non la conosci, lascia 5 km/h: puoi cambiarla a ogni ricerca.»
4. «Ecco le tue impostazioni» — riepilogo con «Modifica» per ognuno, interruttore «Riduci effetti»; aiuto: «Sono salvate in questo dispositivo. Su un altro dispositivo le ritroverai da impostare.»

## Stati
| Stato | Comportamento |
|---|---|
| vuoto | valori predefiniti |
| disabilitato | «Indietro» al passo 1 (con `aria-disabled` e nessun effetto) |
| successo | Pianifica precompilata |
| caricamento / errore | n/a: locale, nessun invio |
| movimento ridotto | cambio di passo istantaneo (altrimenti 240 ms) |
| passaggio / fuoco / premuto | dei pulsanti |
Nessun tempo limite.

## Tastiera e lettore di schermo
A ogni cambio il fuoco va al titolo del passo; «Passo N di 4» è letto (nel titolo o con
`aria-describedby`). «Salta» raggiungibile con Tab. L'indicatore usa `aria-current="step"` se
reso come elenco.

## Token
`--button-*`, `--route-line-*` (indicatore), `--motion-duration-panel`.

## Esempio
```tsx
<Stepper steps={passi} current={n} onNext={avanti} onBack={indietro} onSkip={salta} />
```
