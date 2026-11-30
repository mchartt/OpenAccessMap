# Revisione cancelli 5 e 5b — critico-design, 2026-11-30

Oggetto: design system (tokens.css, base.css, DESIGN.md, schede), pittogrammi, mockup v2.
Contesto pulito, sola lettura.

**Cancello 5 (mockup): passa con correzioni. Cancello 5b (design system): non passa** (sistema
non allineato alla nuova grammatica dei segnali; mockup con valori fuori dai token).

| Criterio | Voto |
|---|---|
| Aderenza a brief e direzione | 3 |
| Qualità e distintività | 3 |
| Pittogrammi | 2 |
| Coerenza sistema ↔ mockup | 2 |
| Accessibilità visibile | 3 |
| Default da stampino | 3 |
| Pavimento della qualità | 3 |

Correzioni (in ordine): (1) **Bloccante** primo schermo a 390 px: azioni sotto la piega (M1);
(2) **Bloccante** Linea su telefono non accessibile (SVG nascosto, `<ol>` con aria-hidden): un solo
`<ol>` semantico a ogni larghezza; (3) segnali sovrapposti sulla mappa: priorità ostacoli > facilitatori
> servizi, richiamo con linea, P/A mai coperti; (4) sistema da allineare ai segnali nuovi
(DESIGN.md, tokens.css, element-marker.md, route-line.md, design.md §3.1); (5) valori inventati nel
mockup da portare nei token; (6) facilitatore e servizio entrambi quadrati (solo colore, 1,24:1);
alone sul triangolo; fonte "ISO 3864" errata per il triangolo bianco con bordo rosso (è il segnale
stradale di pericolo); (7) pittogrammi illeggibili: bordo alto, attraversamento non accessibile,
segnali per non vedenti, tram/bus a 24 px, bastone; foglio di prova a 44 px e su fondi reali;
(8) minori: P/A come lettere ("P" = parcheggio), "ascensore" su fermata del tram, etichette
incoerenti, "Salta l'introduzione" dopo le azioni, 6 esempi, conflitto ux §5 / design §1.5 sui dati
in copertina.

Tre mosse per alzare il livello: cartiglio come tavola vera (nord, legenda, tavola 1 di 4,
coordinate); plastico con camera e luce più espressive e un segnale in primo piano; capitoli come
fermate della Linea invece della griglia 1-2-3-4.

Da non toccare: cartiglio con dati reali datati, linea verticale stile metro, contrasti, filo con
bordo Grafite, fontana/WC/bar/ascensore/carrozzina attiva.

## Arbitraggio del regista
Tutte le correzioni accolte. Facilitatore = cerchio verde; fonte corretta (Convenzione di Vienna
per il triangolo, ISO 7010 per il verde). Dati in copertina: il cartiglio mostra un esempio
**datato** ("calcolato il … alle …"), quindi non promette un esito futuro: si mantiene e si precisa
ux §5 (da confermare con la persona).
