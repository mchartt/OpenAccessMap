# SiteHeader / SiteFooter

**Scopo**: ossatura comune delle pagine (`src/layouts/`): salta al contenuto, nome, navigazione,
azione principale; piè di pagina con fonti, licenze e link legali.

## SiteHeader
**Anatomia**: link «Salta al contenuto» (primo elemento, visibile al fuoco) · logo (marchio +
nome, link alla copertina) · navigazione «Il progetto», «Esempi», «Accessibilità», «Accedi» (o
«Account», «Esci») · ReduceMotionToggle (variante `nav`) · azione «Calcola un percorso» (Button
primary). Altezza 64 px (`--header-height`), fondo Gesso, bordo inferiore Cartone 1 px. Nessuna ombra.

Telefono (< 48rem): logo + pulsante «Menu» [testo nuovo] (`aria-expanded`, `aria-controls`); il pannello si apre
sotto l'intestazione (240 ms, istantaneo con movimento ridotto), Esc lo chiude e riporta il fuoco a «Menu».

| Prop | Tipo | Predefinito |
|---|---|---|
| `current` | voce attiva | nessuna |
| `session` | `{username} \| null` | `null` |
| `sticky` | `boolean` | `true` |

Stati: voce attiva con `aria-current="page"` e sottolineatura 3 px; passaggio sottolineatura 3 px;
fuoco ad anello; con `sticky` la pagina ha `scroll-padding-top` perché il fuoco non finisca sotto.

## SiteFooter
**Anatomia**: nome e frase del brief · fonti dei dati e attribuzioni («© OpenStreetMap
contributors» e le altre fonti) · link «Accessibilità», «Privacy», «Il progetto» · licenze. Fondo
Bianco, bordo superiore Cartone, testo Grafite e Grafite chiaro.

| Prop | Tipo | Predefinito |
|---|---|---|
| `compact` | `boolean` (pagine Operare) | `false` |

## Tastiera e lettore di schermo
`<header>` con `<nav aria-label="Principale">`; `<footer>` con `<nav aria-label="Piè di pagina">`.
Il link «Salta al contenuto» porta a `<main id="contenuto" tabindex="-1">`. Ordine di Tab = ordine visivo.

## Token
`--header-height`, `--z-header`, `--z-skip-link`, `--color-border-decor`, `--button-*`.

## Esempio
```astro
<SiteHeader current="esempi" session={sessione} />
<main id="contenuto" tabindex="-1">…</main>
<SiteFooter />
```
