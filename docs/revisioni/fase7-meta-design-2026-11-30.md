# Revisione di metà fase 7: design (critico-design, contesto pulito)

Data: 2026-11-30. Oggetto: pagine costruite negli incrementi 1-3 (foto `docs/context/fase7/`, codice
`frontend/src/features/result/`, `styles/`). **Esito: passa con correzioni.**

| Criterio | Voto |
|---|---|
| Fedeltà alla direzione | 3 |
| Gerarchia | 4 |
| Tipografia | 2 |
| Colore/contrasto | 5 |
| Mobile | 3 |
| Stati | 4 |

## Bloccante
- **B1** Archivo e Atkinson mai applicati: `tokens.css` chiede "Archivo"/"Atkinson Hyperlegible Next",
  i pacchetti @fontsource-variable dichiarano "… Variable" → ripiego su system-ui.

## Materiali
- **M1** Intestazione a 390 px su due righe; serve logo + "Menu" (v3-390); manca la voce Pianifica.
- **M2** Indicatori sovrapposti sulla mappa (es5, es3): nessuna gestione delle collisioni.
- **M3** Elementi duplicati nella lista (4 panchine consecutive): raggruppare in `legs.ts`.
- **M4** Comandi zoom MapLibre ~29 px < `--target-min` 44 px.

## Minori
- m1 "410 m" va a capo: spazio non divisibile in `formatDistance`.
- m2 Avviso fermate senza icona "!"; `.notice-error` senza colore Rosso freno.
- m3 Maiuscole dai dati ("Bordo Marciapiede"): normalizzare.
- m4 "Arrivo" da solo: v3 dice "Arrivo, <luogo>".
- m5 Link Street View su riga propria allunga la lista su mobile.
- m6 L'attesa non riserva lo spazio della mappa (salto di layout).

Da non toccare: Linea verticale, segnali forma+colore con testo, blocco durata, commutatore
Stradale/Satellite, nota fonte OSM, anello di fuoco.
Idea: segnali degli ostacoli sul binario della Linea verticale alla loro distanza in scala.

## Arbitraggio
Tutti i rilievi B e M accettati; m1-m4 e m6 accettati; m5 tenuto (bersaglio 44 px), gap ridotto.
