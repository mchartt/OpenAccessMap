# Revisione fase 5 (concept) — critico-design, 2026-11-30

Contesto pulito (brief, ux, obiettivi, idee della persona, riferimenti, design.md §0-1), sola lettura.
Contrasti dichiarati ricalcolati: corretti; problemi nelle coppie non dichiarate.

**Esito: Plastico regge meglio, passa con correzioni.**

| Criterio (1-5) | Plastico | Segnaletica | Ora blu |
|---|---|---|---|
| Aderenza al brief | 4 | 3 | 3 |
| Identità e memorabilità | 4 | 2 | 3 |
| Serve l'azione principale | 4 | 4 | 3 |
| Fattibilità entro gen 2027 | 3 | 4 | 2 |
| Accessibilità | 3 | 4 | 2 |
| Coerenza copertina-app | 5 | 3 | 2 |
| Rischio imitazione marchi (5 = nessuno) | 5 | 2 | 4 |
| Libero da default (5 = nessuno) | 4 | 3 | 2 |

Problemi principali:
- **Plastico**: filo arancio e rosso ostacolo indistinguibili (1,56:1) e filo su Cartone 1,82:1; colori
  verde/blu che collidono con M2/M4; "profilo in sezione" che disegna dislivelli che il backend non
  fornisce; Archivo Condensed per i dati contro il caso più vincolato; scopo 3D eccessivo.
- **Segnaletica**: rischio di sembrare segnaletica ufficiale e Noorda/ATM; Overpass deriva dal
  Highway Gothic USA, non dai cartelli italiani; poco memorabile.
- **Ora blu**: illuminazione milanese in gran parte convertita a LED (da verificare): "sodio"
  rischia il falso d'atmosfera; stessa luce per percorso, azione e pericolo; due mondi notte/giorno;
  peso e leggibilità peggiori.

Angolo nuovo proposto: Plastico con **Linea del percorso** (diagramma lineare stile linee metro,
fisso nella copertina come in fruitful, `<ol>` navigabile) e leggibilità presa da Segnaletica.

## Arbitraggio del regista
Accolte tutte le correzioni. Applicate in `docs/design.md` §1.1 e nella tavola
`docs/context/concept/concept-board.html` (pubblicata come artifact privato).
