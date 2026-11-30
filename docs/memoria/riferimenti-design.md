# Ricerca sui riferimenti di design (2026-11-30)

Materiale grezzo per la fase Design. **Nessuna direzione artistica scelta**: qui si osserva cosa
fanno i siti indicati dalla persona e cosa se ne può imparare per OpenAccessMap.
Screenshot: `docs/context/riferimenti/` (hero, 25 %, 50 %, e `*-scroll-sheet.jpg` = 12 fotogrammi
lungo tutta la pagina; fotogrammi singoli in `riferimenti/scroll/`).

## Siti indicati dalla persona
| Sito | Esito | Tecnologia rilevata | Cosa fa bene |
|---|---|---|---|
| fruitful.com | analizzato | Webflow + **GSAP + ScrollTrigger + Lenis**, Lottie, 5 video | Hero chiaro con UNA azione (campo "qual è il tuo obiettivo" + chip di scelta rapida): l'onboarding inizia già nella hero. Sezione "Never stress again" con **telefono fisso (sticky) e contenuto che cambia allo scroll** mentre a sinistra scorrono i passi. Timeline verticale con passi numerati. Fiducia: testimonianze, loghi stampa, FAQ, CTA finale. |
| ghost.ai | analizzato | **canvas WebGL** (Three.js-like), 8 elementi sticky, video in loop + **grana pellicola** in overlay | Prodotto fisico come protagonista: hero con oggetto 3D e lettere giganti; allo scroll il prodotto **si apre in vista esplosa** con etichette tecniche agganciate ai componenti; poi passaggio cinematografico (nuvole → stanza in miniatura → stanza reale) che racconta il "dove vive" il prodotto. Scroll come regia, una scena per messaggio. |
| contralabs.com/creative-intelligence-report-2026 | analizzato | Framer + **Motion + Lenis**, 38 video | Report-film: hero a tutto schermo con video generato (sentiero dorato che scorre tra i fiori, metafora di percorso), transizioni tra scene video al passare delle sezioni, **dati e grafici incastonati** tra le scene. Serif editoriale grande. Lunghissimo (≈45.000 px). |
| revolut.com | **non analizzato** | — | Il sito risponde con verifica anti-bot Cloudflare ai browser automatici: non aggirata. Se serve, la persona può fornire screenshot. |

## Animazioni allo scroll osservate (richiesta esplicita della persona)
1. **Sticky + contenuto che cambia** (fruitful, ghost): un elemento resta fermo, intorno cambia il
   racconto passo per passo. Per OAM: la mappa resta ferma mentre a lato si spiegano i passi
   (scegli dove vai → dici come ti muovi → vedi ostacoli e alternative).
2. **Vista esplosa / scomposizione** (ghost): un oggetto si apre in strati con etichette. Per OAM:
   la città che si separa in strati (strade, mezzi, ostacoli, facilitatori) è il prodotto spiegato.
3. **Percorso come metafora visiva** (contralabs: sentiero di luce; fruitful: linea timeline). Per
   OAM è letterale: il percorso accessibile che si disegna mentre si scorre.
4. **Smooth scroll (Lenis) + timeline (GSAP ScrollTrigger / Motion)**: base tecnica comune ai tre.
5. **Video in loop e grana** come atmosfera (ghost, contralabs): pesanti (38 video in contralabs).

## Vincoli che filtrano i riferimenti per OpenAccessMap
- **Accessibilità come prodotto**: il pubblico include persone con disabilità visive e motorie.
  Scroll-jacking, scroll lunghissimi e movimento continuo sono barriere: servono
  `prefers-reduced-motion`, navigazione da tastiera, alternative statiche, testo leggibile,
  controlli grandi. Un sito sull'accessibilità che non è accessibile perde credibilità.
- **Peso**: utenti anche da telefono in mobilità, su rete cellulare.
- **Dati reali**: le animazioni dimostrative devono usare percorsi e ostacoli veri di Milano
  (ci sono 6 percorsi dimostrativi reali in `/debug-route`), non dati inventati.

## Catalogo 21st.dev (Mobbin non disponibile: richiede piano a pagamento)
Spunti pertinenti trovati (solo metadati, nessun codice importato):
- "Hero Section" (clevision/goride): mappa-città animata in stile carta, il telefono fa da finestra
  sulla mappa, tocco per scegliere la destinazione. Vicino all'idea "vedere dal vivo dove si va".
- "Sketch City Hero" (kedhareswer): panorama urbano disegnato, intestazione a comparsa.
- "Interactive 3D Hero Header" (wrapcoders): WebGL con inclinazione prospettica.
- "Multi-Step Setup Wizard" (olewandowski1): onboarding a schede con barra di avanzamento e riepilogo.

## Prima lettura (non ancora una scelta)
Il riferimento più vicino alla **struttura** di cui ha bisogno OAM è fruitful (una sola azione
chiara, onboarding che nasce nella hero, passi spiegati con elemento fisso). Il più vicino
all'**idea di prodotto 3D** richiesta (mappa 3D, omino che si muove) è ghost (oggetto 3D
protagonista, scomposizione a strati guidata dallo scroll). Contralabs è il riferimento di
**atmosfera e narrazione**, ma il suo peso e il movimento continuo sono in tensione con
l'accessibilità. La scelta spetta alla fase Design, con la persona.
