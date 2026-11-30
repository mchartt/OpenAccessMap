# ADR-001: Frontend in Astro con isole React e TypeScript

- **Stato**: proposta (da approvare dalla persona)
- **Data**: 2026-11-30
- **Chi decide**: la persona, su proposta di Claude

## Contesto
Pagine di natura diversa (`docs/tipologia.md`): una copertina cinematografica 3D (modalità
Esperienza, LCP ≤ 2,5 s con copertina statica, JS iniziale ≤ 170 KB) e pagine operative molto
interattive (Pianifica, Risultato con mappa 2D/3D, percorso guidato, stati di attesa). Servono
account (sessione del backend Flask), budget 0 €, scadenza gennaio 2027, manutenzione per anni
da una persona con Claude, testi in file separati dal codice, compatibilità continua con un
backend Python che non si può modificare (ADR-002, ADR-003).
Versioni correnti verificate su npm il 2026-11-30: astro 7.4.13, react 19.3.1, vite 8.4.0,
typescript 7.0.2, zod 4.6.7, maplibre-gl 6.20.0, three 0.187.0, gsap 3.15.1, vitest 5.1.2.

## Decisione
**Astro** (output statico) per tutte le pagine, con **isole React + TypeScript** solo dove serve
interattività (ricerca, calcolo, mappa, percorso guidato, scena 3D). Nessun server Node: la build
produce file statici serviti dal ponte (ADR-003). Contenuti e testi in `frontend/src/content/` con
schemi **zod** (validati in build).

## Alternative considerate
| Alternativa | Pro | Contro | Perché no |
|---|---|---|---|
| Vite + React SPA | Semplice per un'app; un solo modello mentale | Copertina servita come JS: LCP e versione senza JS peggiori; tutto il JS caricato per ogni pagina | Peggiora M1/O3 sulla copertina |
| Next.js | Ecosistema ampio, rendering lato server | Richiede un server Node oltre a Flask: due processi, hosting più complesso e non gratuito con il backend | Complessità e costi senza beneficio (l'app non ha bisogno di rendering lato server: i dati sono per utente e arrivano dal ponte) |
| Template Jinja del backend riscritti | Nessun nuovo strumento | Si modificano file del team: conflitti a ogni sincronizzazione; 3D e stati complessi scomodi | Viola il vincolo "backend non modificabile" |
| HTML senza framework | Leggero | Molte pagine con parti ripetute, app complessa | Non regge le pagine operative |

## Conseguenze
- **Positive**: copertina statica velocissima con 3D caricato dopo; isole che portano JS solo dove
  serve; TypeScript per contratti e tipi con invarianti; build statica = hosting gratuito ovunque.
- **Negative**: due linguaggi nel repository (Python del ponte, TypeScript del frontend); Node
  serve solo in sviluppo e build.
- **Modi di guasto**: rottura di compatibilità in un aggiornamento maggiore di Astro/React →
  versioni bloccate nel `package-lock.json`, aggiornamenti mensili verificati da `ops/compat-check.sh`.
- **Costi operativi**: 0 €.

## Compromesso accettato
Un passo di build in più in cambio di prestazioni della copertina e separazione netta dal backend.

## Come verificarla
Lighthouse telefono: copertina ≥ 75 con 3D, pagine operative ≥ 90; JS iniziale ≤ 170 KB per pagina
(report di build) alla fine del primo incremento verticale.
