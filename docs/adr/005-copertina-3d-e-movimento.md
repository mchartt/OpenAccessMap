# ADR-005: Copertina in three.js guidata dallo scroll nativo con GSAP ScrollTrigger; video con Remotion

- **Stato**: proposta
- **Data**: 2026-11-30
- **Chi decide**: la persona, su proposta di Claude

## Contesto
M13: scena 3D in 4 capitoli con l'omino che cambia nel capitolo 2; stessa sequenza statica con
movimento ridotto o senza WebGL; LCP ≤ 2,5 s con copertina statica, 3D caricato dopo; ≥ 50 fps su
computer medio e ≥ 30 su telefono medio; nessuno scroll forzato (`docs/ux.md` §5). Budget 0 €:
niente video generati a pagamento; la persona indica Remotion o strumenti equivalenti per gli
asset video.

## Decisione
- **three.js** (0.187) per la scena, in un'isola caricata dopo il primo disegno.
- **GSAP + ScrollTrigger** (3.15) collegano l'avanzamento dei capitoli allo **scroll nativo**.
  **Niente Lenis** né scroll morbido simulato (contrasta con `docs/ux.md` §5 e con l'accessibilità).
- Coordinamento con un **Mediator** (`ScrollDirector`): capitoli, omino, camera e testi non si
  conoscono tra loro. Ogni capitolo implementa la stessa interfaccia `Chapter` con due
  realizzazioni (**Strategy**): `WebGLChapter` e `StaticChapter`; quella statica è la base,
  quella 3D è un miglioramento progressivo.
- **Qualità adattiva**: misura dei fps e riduzione automatica (risoluzione, ombre, densità) sotto soglia.
- **Remotion** (render locale, gratuito per uso individuale: licenza da riverificare in fase 6)
  per i video e le immagini della versione statica e per eventuali clip; in alternativa
  registrazione della scena con Playwright + ffmpeg.

## Alternative considerate
| Alternativa | Pro | Contro | Perché no |
|---|---|---|---|
| React Three Fiber | Dichiarativo, integrato con React | Peso e astrazioni in più per una sola scena | three.js diretto basta |
| Film di fotogrammi (sito-film corsia B) | Massima resa visiva | 15-60 MB a visita, generazione a pagamento | Budget e accessibilità |
| Spline / scene esportate | Veloce da prototipare | Dipendenza da servizio esterno, peso, licenza | Controllo e costi |
| Lenis per scroll morbido | Effetto "premium" | Altera lo scroll nativo, problemi con tastiera e lettori di schermo | Accessibilità |

## Conseguenze
- **Positive**: copertina leggera all'avvio, scena ricca dopo, versione statica equivalente.
- **Negative**: la scena è codice su misura da mantenere.
- **Modi di guasto**: WebGL assente o scheda lenta → versione statica; script 3D fallito → la
  pagina resta completa.
- **Costi operativi**: 0 €.

## Compromesso accettato
Meno "effetto scroll morbido" in cambio di uno scroll che funziona per tutti.

## Come verificarla
Lighthouse copertina ≥ 75 telefono; misura fps su profilo telefono; test con
`prefers-reduced-motion` e WebGL disattivato: stessi 4 titoli e testi presenti.
