# Avvio dell'applicazione in locale

## Modo consigliato in sviluppo: `ops/dev-up.sh` [VERIFICATO 2026-11-30]
Avvia gli stessi componenti del Docker Compose ufficiale, senza Docker e senza toccare il backend:
- OTP (versione letta da `docker-compose.yml`, oggi 2.7.0) come jar Java 21;
- Flask `app/main.py` in un virtualenv con `app/requirements.txt`.

```bash
ops/dev-up.sh            # idempotente, processi in background
ops/dev-up.sh --rebuild-graph
ops/dev-down.sh
```
- Runtime **fuori dal repo** in `$OAM_RUNTIME` (default `../oam-runtime`): `venv/`, `otp/` (jar + grafo),
  `data/database.db` (utenti di sviluppo), `logs/` (`otp-build.log`, `otp.log`, `flask.log`), `sync/`.
- Il grafo OTP si ricostruisce da solo quando cambiano dati/config OTP del repo o la versione OTP
  (hash in `graph/.data-hash`). Build: ~1,5 min, ~6 GB RAM (`OTP_XMX` per cambiare).
- App: http://localhost:5000 — OTP debug UI: http://localhost:8080.
- Requisiti: Python ≥3.10, Java 21, ~8 GB RAM libera, rete verso gli host in tabella.

### Chiave OpenRouteService
- Sessione cloud Claude: segreto di rete "OpenRouteService API key" salvato sull'ambiente
  `openaccessmap` per `api.heigit.org`; lo script passa un segnaposto e il proxy inietta la chiave.
- Computer personale: creare `.env` nella radice (già in `.gitignore`) con `ORS_API_KEY=...`
  (chiave gratuita su https://account.heigit.org/).

### Host di rete necessari
| Host | Perché |
|---|---|
| api.heigit.org | ORS tratti a piedi (chiave) |
| nominatim.openstreetmap.org | geocoding indirizzi |
| tile.openstreetmap.org, server/services.arcgisonline.com | tile mappe |
| cdn.jsdelivr.net, cdnjs.cloudflare.com, code.jquery.com | librerie della mappa folium e Leaflet |
| raw.githubusercontent.com | scraper accessibilità ascensori (hourlyMonitor) |
| repo1.maven.org | download jar OTP |

## Modo ufficiale del team: Docker Compose
`docker compose up --build` (README). Monta `/opt/openaccessmap/data` dell'host, richiede
`.env` con `ORS_API_KEY`, espone solo `127.0.0.1:5000`. Include lo scheduler ofelia che ogni 4 h
ricostruisce il grafo. Non usato in sviluppo frontend per non dipendere da percorsi assoluti
dell'host e dal socket Docker.

## Verifica che tutto funzioni
```bash
ops/compat-check.sh      # contratto statico + avvio + 12 controlli HTTP sul backend reale
```
Utente di prova: il test crea ogni volta un utente `compatNNNNN`. Percorsi dimostrativi:
`http://localhost:5000/debug-route?path_id=1..6` senza login.
