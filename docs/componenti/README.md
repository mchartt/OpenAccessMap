# Componenti del sistema «Plastico» (v2.0.0)

Una scheda per componente. Regole del sistema in `DESIGN.md`; valori in
`frontend/src/styles/tokens.css`. I componenti usano solo token semantici o di componente.

Ogni scheda: scopo e quando non usarlo, anatomia, props (≤ 7), varianti (stesso contratto:
chi usa il componente non deve sapere quale variante riceve), stati, tastiera, lettore di schermo,
limiti dei contenuti, token, esempio. I testi tra «» vengono da `docs/ux.md` e si usano così, **tranne** quelli marcati `[testo nuovo]`: sono proposte di questo sistema da validare con la persona. Le scelte visive non presenti in `docs/design.md` sono marcate `[derivato]`.
`[ASSUNZIONE]` e `[FASE 4]` riprendono le marcature di `docs/ux.md`.

Regole comuni a tutti (ux §7):
- bersagli ≥ 44 × 44 px; fuoco sempre visibile (anello Grafite 3 px con spazio e alone Bianco 2 px) e mai coperto da elementi fissi;
- etichetta visibile, mai solo segnaposto;
- «disabilitato» spiega sempre il motivo in testo vicino al controllo;
- `role="status"` per attese e conferme, `role="alert"` solo per errori che bloccano il compito;
- movimento ridotto: nessuna transizione oltre il cambio di stato.

| Componente | File | Cartella di codice prevista |
|---|---|---|
| Button | `button.md` | `src/components/` |
| TextField | `text-field.md` | `src/components/` |
| AddressSearch | `address-search.md` | `src/features/planner/` |
| FavouritePicker | `favourite-picker.md` | `src/features/planner/` |
| TravelProfileControls | `travel-profile-controls.md` | `src/features/planner/` |
| CalculateAction + WaitState | `calculate-action.md` | `src/features/planner/` |
| RouteLine | `route-line.md` | `src/features/result/` |
| ElementMarker | `element-marker.md` | `src/features/map/` |
| ElementList | `element-list.md` | `src/features/result/` |
| LegList | `leg-list.md` | `src/features/result/` |
| MapView | `map-view.md` | `src/features/map/` |
| ReduceMotionToggle | `reduce-motion-toggle.md` | `src/components/` |
| Notice (Alert) | `notice.md` | `src/components/` |
| Stepper | `stepper.md` | `src/features/onboarding/` |
| SiteHeader / SiteFooter | `site-header-footer.md` | `src/layouts/` |
