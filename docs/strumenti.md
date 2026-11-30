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
| Asset generati | Higgsfield (MCP) | collegato, solo lettura/import | da valutare in fase 6 | a consumo |
| Deploy | Vercel / Render (MCP collegati) | — | da decidere in fase 9 | da valutare |

## Chiavi necessarie (solo i nomi, mai i valori)
| Nome variabile | Servizio | Dove |
|---|---|---|
| `ORS_API_KEY` | OpenRouteService | cloud: segreto di rete dell'ambiente; computer: `.env` (gitignored) |
| `FLASK_SECRET_KEY` | firma cookie di sessione Flask | facoltativa in sviluppo |
