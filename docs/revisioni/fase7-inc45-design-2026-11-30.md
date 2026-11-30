# Revisione incrementi 4-5: design (critico-design, contesto pulito)

Data: 2026-11-30. Oggetto: Pianifica, Accedi, Registrati, Benvenuto (foto `docs/context/fase7/`).
**Esito: passa con correzioni, nessun bloccante.** Punti della revisione precedente risolti
(font, menu 390, zoom 44, raggruppamento); segnali sovrapposti risolti in parte; m4 aperto.

| Fedeltà | Gerarchia | Tipografia | Colore | Mobile | Stati |
|---|---|---|---|---|---|
| 4 | 3 | 4 | 5 | 3 | 4 |

## Materiali
- M1 Pulsante pieno «Calcola un percorso» nell'intestazione compete con l'azione di ogni pagina interna: nelle pagine dell'app diventa voce «Pianifica» con `aria-current` (v3 tavola 2).
- M2 Segnali ancora sovrapposti vicino alla partenza (contatori, fermate); margine dell'inquadratura.
- M3 Pianifica lunga, azione lontana: con un profilo salvato mostrare il riepilogo + «Modifica»; anteprima più bassa a 390.
- M4 Motivo del blocco poco leggibile; stile disabilitato fuori dai token `--button-disabled-*`.
- M5 Errore di Accedi contraddittorio e con link secondario dentro.

## Minori
m1 avviso «Resterà nei preferiti» sembra un campo; m2 campo vuoto e attivo con lo stesso peso;
m3 «Facoltativo» ripetuto; m4 «Salta» all'ultimo passo; m5 password stretta a 390; m6 «Arrivo»
senza luogo; m7 `.notice-error` definito due volte.

Da non toccare: riepilogo d'errore con link, sessione scaduta, attesa lunga, legenda P/A, barra a
4 segmenti, riepilogo parametri, Linea verticale e raggruppamento.
Idea: l'indicatore d'attesa come Filo che si disegna da P ad A nell'anteprima.

## Arbitraggio
Accettati M1-M5 e m1-m7. M5: la contraddizione era già corretta dopo la foto (password non
rivalutata dopo l'errore del server); si toglie il link dentro l'errore. m4: «Indietro» al passo 1
resta disabilitato con `aria-disabled` come da scheda stepper; «Salta» si toglie all'ultimo passo.
L'idea del Filo nell'anteprima va nel lavoro futuro (non è una correzione).

## Esito delle correzioni
M1: nelle pagine dell'app «Pianifica» è la prima voce di navigazione (con `aria-current`); il
pulsante pieno resta solo in copertina. M2: segnali disposti evitando anche le fermate, distanza
che lascia spazio ai contatori. M3: con un profilo salvato «Come ti muovi» è un riepilogo con
«Modifica»; anteprima alta 12rem a 390 px. M4: motivo del blocco in testo normale, pulsante con i
token `--button-disabled-*`. M5: nessun link dentro l'errore di Accedi. m1 avviso a barra,
m3 doppione tolto, m4 «Salta» assente all'ultimo passo, m5 password impilata sotto 480 px, m6
«Arrivo, Piazza del Duomo, Milano», m7 `.notice-error` unificato. m2 (peso del campo vuoto) aperto.
Foto: `pianifica-profilo-salvato-*.png`, `pianifica-risultato-1440.png`.
