# Revisione di metà fase 7: codice (revisore-ingegneria, contesto pulito)

Data: 2026-11-30. Oggetto: `bridge/`, `frontend/src` (incrementi 1-3), metriche in
`fase7-metriche-frontend.txt`. **Esito: passa con correzioni, nessun bloccante.**

## Materiali
1. Memento del modulo in memoria (`services/client.ts`): perso passando ad /accedi/ → `sessionStorage` con schema zod.
2. Invarianti aggirabili dai tipi: `makeRouteRequest`/`makePlace` restituiscono il tipo grezzo; il geocoder
   crea `Place` senza `makePlace`; `speedKmh: SpeedKmh | number` annulla il brand → tipi con brand.
3. Facciata legata all'adattatore concreto (`FacadeDeps extends BridgeServices`) → `ServicePorts` in
   `ports.ts`, adattatori divisi per porta.
4. MapView non segue un cambio di `route` (`fallback` fissato al primo render; satellite sempre "none").
5. Errori della mappa inghiottiti (`map.on("error", () => undefined)`): nessun ripiego se lo stile non carica.
6. Guardia Origin contro `request.host` fragile dietro un proxy che riscrive Host → origine configurabile / ProxyFix.
7. Abort durante la lettura del corpo diventa `unknown` invece di `cancelled` (`http.ts`).

## Minori
Ternario morto in `http.ts`; `wait` non annullabile e 800 ms < 1 s della policy Nominatim; `refreshed`
condiviso tra calcoli sovrapposti; `.catch` e pulizia timer mancanti in ExampleResult; 500 HTML dal ponte
se `route_payload` solleva; rilettura `get_json()`; SameSite del cookie per `/classic` (da confermare);
`/health` senza cache; valori di design scritti a mano in `gesso.ts`/`MapView.tsx`; documentazione non
allineata (§5 MapElement, MapStrategy in §3/§8, ADR-002 regola 2).

## Soglie
Da correggere prima dell'incremento 4: MapView.tsx, ExampleResult.tsx (→ hook condiviso), http.ts,
adapters/bridge/index.ts. Motivabili: routeRequest.ts, gesso.ts, legs.ts, services/index.ts.

## Arbitraggio
Accettati 1-5 e 7 (prima dell'incremento 4). 6: Origin configurabile con `OAM_PUBLIC_ORIGIN` (facoltativo).
Minori accettati tranne SameSite (configurazione del backend in esecuzione: domanda aperta per la persona).
