# Revisione incrementi 4-5: codice (revisore-ingegneria, contesto pulito)

Data: 2026-11-30. **Esito: non passa** (un bloccante), poi corretto (vedi Arbitraggio).

## Bloccante
- B1 `safeNext`: reindirizzamento aperto con `?dopo=/%09/evil.com` (il browser toglie il tab →
  `//evil.com`). Correzione: risolvere con `new URL`, accettare solo la stessa origine.

## Materiali
- M1 Geocoder: due Invio ravvicinati durante l'attesa di 1 s, testo cambiato senza annullare,
  distanza minima per campo e non per pagina, attesa non annullata allo smontaggio.
- M2 Tipo di difficoltà in `sessionStorage` anche senza consenso e anche se l'invio fallisce.
- M3 «Esci» con `fetch` diretto in Base.astro: va a `/` anche se fallisce, non svuota memento.
- M4 Fuoco sugli errori di punto già scelto (`ChosenAddress`) e di velocità non va da nessuna parte.
- M5 Accoppiamento Welcome → planner (chiavi, `clampSpeed`); archivio del profilo costruito in due punti.
- M6 `PlannerNotice` fa due lavori; lo stato `unavailable` non offre «Riprova».

## Minori
`refreshed` non azzerato; `favouriteToPlace` senza `makePlace`; `NO_RETURN` senza barra finale;
link «Accedi» per `email_taken` perde `?dopo`; mappa in caricamento infinito senza errore;
sessione letta due volte; memento letto durante l'hydration.

## Metriche
Non reggono: useAddressSearch (programmatore richieste estraibile), PlannerNotice, Base.astro,
moduli account senza motivazione (hook `useAccountForm` comune), useMaplibre in parte.
Reggono: TravelProfileControls, fanOut di Planner/PointFields, label.ts, state.ts, services/index.ts.

## Arbitraggio
Tutti i rilievi accettati. B1 corretto per primo con test d'attacco (tab, a capo, barre codificate).

## Esito delle correzioni
- B1 corretto: `safeNext` con `new URL` e confronto d'origine; test con tab, a capo e barre
  codificate; provato nel browser: `?dopo=/%09/example.org/…` porta a `/pianifica/`.
- M1 corretto: programmatore unico nella facciata (≥ 1 s per pagina, ritentativi compresi,
  annullabile), «Cerco…» subito, scrivere annulla la ricerca in corso; test con timer finti.
- M2 corretto: resta solo "sedia a rotelle sì/no", solo se l'account esiste, letto e cancellato.
- M3 corretto: `headerSession.ts` usa la facciata; se l'uscita fallisce lo dice; `signOut` svuota
  il memento (test).
- M4 corretto: il fuoco va a «Cambia» del punto in errore o al regolatore della velocità.
- M5 corretto: chiavi in `services/adapters/local/keys.ts`, profilo dalla facciata
  (`deviceProfile()`), `clampSpeed` in `domain/speed.ts`.
- M6 corretto: `SessionNotice` e `PlanErrorNotice`, tabella azione → controllo, «Riprova».
- Minori corretti: `refreshed` azzerato, preferito → `makePlace`, `NO_RETURN` senza barra,
  `?dopo` sul link Accedi di `email_taken`, timeout di 15 s sul caricamento della mappa, sessione
  letta una volta per pagina (cache nella facciata).
- Aperti: memento letto durante l'hydration (oggi innocuo: il modulo appare dopo il controllo
  della sessione); metriche elencate in `fase7-metriche-frontend.txt`.
Verifiche dopo le correzioni: Vitest 137/137, `astro check` 0, eslint 0, build ok; flussi reali
di Pianifica, stati d'errore e account a 1440 e 390 px ripassati; axe 0 violazioni;
`verifica-pagina controlli` 0 errori su 6 pagine.
