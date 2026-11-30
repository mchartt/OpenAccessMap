# Notice (Alert, messaggi di sistema)

**Scopo**: dire cosa è successo e cosa fare: errore di compito, avviso nel contesto, conferma,
stato di sistema. **Non usarlo** per errori di campo (sono di TextField) né come pubblicità.

**Anatomia**: contenitore (raggio 8 px, bordo sinistro 4 px, padding 16 px) · icona Lucide
(cerchio con «!» per errore, «i» per informazione, spunta per conferma) · titolo facoltativo · testo
· azioni facoltative («Riprova», «Annulla»). Nessuna ombra.

## Props
| Nome | Tipo | Predefinito |
|---|---|---|
| `tone` | `"danger" \| "success" \| "info"` | `"info"` |
| `title` | `string` | nessuno |
| `children` | testo | obbligatorio |
| `actions` | pulsanti | nessuna |
| `takeFocus` | `boolean` (errori di compito) | `false` |

## Varianti
| Tono | Fondo | Bordo sinistro | Ruolo ARIA |
|---|---|---|---|
| danger | Rosa freno | Rosso freno | `alert` (errori che bloccano il compito) |
| success | Bianco | Verde varco | `status` |
| info | Bianco | Bordo | nessuno (testo statico) o `status` per stato di sistema |
Testo sempre Grafite (13,84:1 su Rosa freno); il colore non è mai l'unico segnale (icona + parole).

## Uso (ux §7.11)
| Tipo | Dove | Ruolo | Durata |
|---|---|---|---|
| errore di compito (calcolo, accesso) | sopra il modulo, fuoco sul messaggio | `alert` | finché non si riprova |
| avviso (stato ascensore, preferito non eliminabile) | nel contesto | testo statico | permanente |
| conferma («Logout effettuato», preferito salvato) | in cima al contenuto | `status` | fino al cambio pagina |
| stato di sistema (backend spento) | pagina o riquadro | `status` | finché vale |
**Mai a scomparsa temporizzata**, mai comparsa animata con movimento ridotto. Mai traceback, nomi
di servizi interni o testo inglese.

## Stati
Riposo e, per le azioni interne, quelli di Button. Nessuno stato di caricamento proprio.

## Tastiera e lettore di schermo
Con `takeFocus`: `tabindex="-1"` e fuoco programmatico sul contenitore. Riepilogo errori dei
moduli: Notice danger con link ai campi.

## Contenuti
Testo ≤ 3 frasi: cosa è successo, cosa fare. Esempio: «Calcolo annullato. I dati sono ancora nel modulo.»

## Token
`--notice-*`.

## Esempio
```astro
<Notice tone="danger" takeFocus actions={<Button variant="secondary" label="Riprova" />}>
  Ricerca non disponibile, riprova tra poco
</Notice>
```
