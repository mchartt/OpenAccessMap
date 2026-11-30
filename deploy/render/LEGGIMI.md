# OpenAccessMap su Render (piano gratuito)

Due servizi gratuiti nello spazio di lavoro Render, regione Frankfurt:

| Servizio | Indirizzo | Cosa fa |
|---|---|---|
| `openaccessmap` | https://openaccessmap.onrender.com | sito, ponte `/api/v1`, interfaccia originale `/classic`, backend del team |
| `openaccessmap-otp` | https://openaccessmap-otp.onrender.com | OpenTripPlanner con il grafo di Milano (300 MB di heap) |

Si ripubblicano da soli a ogni push sul branch collegato. A ogni build OTP aggiorna il GTFS con
lo script del team (stazioni non accessibili) e ricostruisce il grafo.

## Variabili da inserire nel pannello (Dashboard → openaccessmap → Environment)
Valori segreti: si inseriscono SOLO nel pannello, mai in chat o nel repository.

| Variabile | Valore |
|---|---|
| `ORS_API_KEY` | la tua chiave OpenRouteService (senza: i tratti a piedi non si calcolano) |
| `FLASK_SECRET_KEY` | pulsante **Generate** (senza: le sessioni scadono a ogni riavvio) |
| `LITESTREAM_ENDPOINT` | Supabase → Project Settings → Storage → S3 Connection → Endpoint |
| `LITESTREAM_REGION` | stessa pagina → Region |
| `LITESTREAM_ACCESS_KEY_ID` | stessa pagina → S3 Access Keys → nuova chiave |
| `LITESTREAM_SECRET_ACCESS_KEY` | idem (si vede una volta sola) |

Già impostate: `OTP_URL` (indirizzo del servizio OTP), `OAM_OTP_PING_TIMEOUT=20` (con la CPU
ridotta OTP può metterci più di 3 s a rispondere alla verifica di disponibilità), `ORS_API_KEY` e
`FLASK_SECRET_KEY` (inserite il 2026-11-30).

`LITESTREAM_BUCKET` è già impostata a `openaccessmap-backup`: crea in Supabase → Storage un
bucket **privato** con questo nome. Senza le variabili di Litestream il sito funziona ma account e
preferiti si perdono a ogni riavvio (il servizio gratuito si riavvia dopo 15 minuti senza visite).

## Limiti del piano gratuito (da sapere)
- Dopo 15 minuti senza visite i servizi si fermano: la prima visita dopo una pausa attende circa
  1 minuto, e il primo calcolo può richiedere 30-60 s (la pagina lo dice e offre «Annulla»).
- CPU ridotta: i calcoli successivi richiedono qualche secondo.
- Ore gratuite condivise con gli altri servizi dello spazio di lavoro (750 al mese): da
  controllare in Billing se il traffico cresce.
