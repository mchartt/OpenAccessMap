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
