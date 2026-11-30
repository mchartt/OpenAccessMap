# Strumenti del progetto: OpenAccessMap

| Bisogno | Strumento scelto | Connettore o chiave | Stato | Costo |
|---|---|---|---|---|
| Codice e versioni | GitHub (fork mchartt/OpenAccessMap) | sessione cloud, push sul fork | pronto | 0 € |
| Routing mezzi | OpenTripPlanner 2.7.0 locale | — | pronto | 0 € |
| Routing a piedi | OpenRouteService (HeiGIT) | segreto di rete `api.heigit.org` | pronto | piano gratuito |
| Geocoding | Nominatim | — | pronto (errori transitori) | 0 € |
| Prove nel browser, screenshot | Playwright + Chromium preinstallati | — | pronto | 0 € |
| Riferimenti UI | 21st.dev (MCP) | collegato | pronto (solo metadati) | 0 € |
| Riferimenti UI | Mobbin (MCP) | collegato | **non utilizzabile: serve piano a pagamento** | — |
| Esplorazione design | Superdesign, Impeccable (skill del plugin) | — | da usare in fase 5 | da valutare |
| Asset video | Higgsfield (MCP) | collegato, ma il connettore NON genera media (solo elenco/import) | utilizzabile solo per importare generazioni fatte sul sito se gratuite | piano gratuito se esiste |
| Asset video ed effetti di scroll | **Remotion** (video da codice React, render locale con ffmpeg) o equivalenti gratuiti (Three.js/WebGL registrato con Playwright + ffmpeg) | — | scelta della persona, da usare in fase 6 | 0 € (licenza Remotion gratuita per uso individuale: da riverificare) |
| Immagini | create da noi (SVG, render 3D, illustrazione da codice) | — | fase 6 | 0 € |
| Deploy | Vercel / Render (MCP collegati) | — | da decidere in fase 9 | da valutare |

## Chiavi necessarie (solo i nomi, mai i valori)
| Nome variabile | Servizio | Dove |
|---|---|---|
| `ORS_API_KEY` | OpenRouteService | cloud: segreto di rete dell'ambiente; computer: `.env` (gitignored) |
| `FLASK_SECRET_KEY` | firma cookie di sessione Flask | facoltativa in sviluppo |
