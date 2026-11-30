# Pubblicazione (fase 9)

## In produzione: Render, piano gratuito (2026-11-30)
- **Sito**: https://openaccessmap.onrender.com (servizio `openaccessmap`, `deploy/render/Dockerfile.web`)
- **Percorsi**: https://openaccessmap-otp.onrender.com (servizio `openaccessmap-otp`, `deploy/render/Dockerfile.otp`)
- Regione Frankfurt, ripubblicazione automatica dal branch collegato; guida e variabili in
  `deploy/render/LEGGIMI.md`.
- Misure (Docker con limite 512 MB, come Render gratuito): OTP 404 MB con 300 MB di heap, sito
  220 MB; 3 percorsi reali e 3 esempi calcolati, nessuna uscita per memoria.
- Controlli sul sito pubblicato: tutte le pagine 200; registrazione con JavaScript → Benvenuto;
  senza JavaScript → POST all'interfaccia originale (difetto trovato e corretto: prima la password
  finiva nell'indirizzo); `"otp":true` dopo l'avvio.
- In attesa della persona: `ORS_API_KEY` (senza, i calcoli falliscono con messaggio pulito),
  `FLASK_SECRET_KEY`, variabili Litestream di Supabase.

## Alternativa documentata: Oracle Cloud Always Free
| Voce | Scelta |
|---|---|
| Dove | VM Oracle Cloud «Always Free» (Ampere A1 ARM, 2 OCPU / 12 GB), Ubuntu 24.04 |
| Come | `docker-compose.yml` del team (intatto) + `deploy/oracle/docker-compose.oracle.yml` (ponte + frontend, Caddy, Litestream) |
| HTTPS | Caddy con certificato Let's Encrypt automatico; indirizzo gratuito `<ip>.sslip.io` o dominio proprio |
| Database | SQLite del backend, copiato in continuo su Supabase Storage (Litestream, ogni 10 s, 7 giorni di storia); ripristino automatico prima dell'avvio |
| Attività periodiche | quelle del team (ofelia): ricostruzione del grafo ogni 4 ore, controllo stazioni ogni ora |
| Segreti | `.env` sulla VM (permessi 600): ORS, FLASK_SECRET_KEY generata, chiavi S3 di Supabase |
| Costo | 0 € |
| Guida | `deploy/oracle/LEGGIMI.md` |

## Prove eseguite (2026-11-30, in questo ambiente con Docker, architettura x86)
- Build delle immagini e avvio dell'intero stack con un solo comando: ok.
- Primo avvio senza grafo: costruito dal percorso del team; `/api/v1/health` con `"otp":true`
  in HTTPS dopo 90 s.
- Flusso reale attraverso Caddy: registrazione → Benvenuto → Pianifica → percorso calcolato e
  preferito salvato; intestazioni HSTS, Referrer-Policy, Permissions-Policy presenti.
- **Ripristino**: database cancellato a servizi fermi → al riavvio Litestream lo ricostruisce
  dalla copia prima che il backend parta; 3 utenti e 1 preferito presenti.
- Programmatore del team: 2 attività registrate. Memoria complessiva ~2,5 GB.
- Non provato qui: S3 di Supabase (provata la copia su file, stessa logica; configurazione S3
  dalla guida ufficiale di Litestream), architettura ARM (immagini multi-architettura verificate:
  OTP, Caddy, Litestream, ofelia, python, node), regole di rete di Oracle.

## Rischi e cose da sapere
- Il gratuito Oracle è stato ridotto nel 2026 (da 4/24 a 2/12): 12 GB bastano (picco ~3 GB in
  costruzione del grafo con `-Xmx5g`).
- Fase 8 (verifica completa) non ancora eseguita: pubblicazione anticipata su richiesta della
  persona (`docs/decisioni.md`).
- Informativa privacy in bozza: titolare, contatto, finalità del dato sulla salute e
  conservazione da completare prima di raccogliere dati reali.
