# Pubblicare OpenAccessMap gratis: Oracle Cloud + Supabase

Risultato: il sito completo (nuovo frontend, ponte, backend del team, OpenTripPlanner, attività
ogni ora e ogni 4 ore) su una macchina virtuale gratuita, in HTTPS, con il database copiato in
continuo su Supabase. Costo: 0 €. Tempo: circa 40 minuti la prima volta.

Il backend del team non viene toccato: si usa il suo `docker-compose.yml` più il file aggiuntivo
`deploy/oracle/docker-compose.oracle.yml`.

## 1. Supabase: dove vive la copia del database (10 minuti)
1. Entra su https://supabase.com e crea un progetto (nome: `openaccessmap`, regione in Europa,
   per esempio Frankfurt). La password del database non serve qui: conservala comunque.
2. Menu **Storage** → **New bucket** → nome `openaccessmap-backup`, **non pubblico**.
3. **Project Settings → Storage → S3 Connection**: copia **Endpoint** e **Region**; in
   **S3 Access Keys** crea una chiave e copia **Access key ID** e **Secret access key**
   (la seconda si vede una volta sola). Non incollarle in chat né in un file del repository:
   le scriverai solo nello script di installazione.

## 2. Oracle Cloud: la macchina gratuita (15 minuti)
1. Registrati su https://cloud.oracle.com/free (serve una carta per la verifica d'identità: il
   piano «Always Free» non addebita nulla). Scegli una regione vicina (es. Milano o Frankfurt):
   non si cambia dopo.
2. **Compute → Instances → Create instance**:
   - Image: **Ubuntu 24.04** (Canonical).
   - Shape: **Ampere → VM.Standard.A1.Flex**, **2 OCPU, 12 GB** (dentro il limite gratuito).
   - Networking: lascia la rete proposta, con **indirizzo IPv4 pubblico** assegnato.
   - SSH keys: «Generate a key pair» e scarica la chiave privata (o carica la tua).
   - Boot volume: 50 GB va bene.
   Se compare «Out of capacity», riprova più tardi o in un altro «availability domain».
3. **Apri le porte 80 e 443**: nella pagina dell'istanza → Virtual cloud network → Security
   Lists → Default → **Add Ingress Rules**: Source CIDR `0.0.0.0/0`, protocollo TCP, porte
   `80,443`.

## 3. Installazione (10-15 minuti, quasi tutto automatico)
Collegati alla macchina (Windows: PowerShell; macOS/Linux: Terminale):
```bash
ssh -i percorso/della/chiave.key ubuntu@IP_PUBBLICO
```
Poi lancia:
```bash
curl -fsSL https://raw.githubusercontent.com/mchartt/OpenAccessMap/feature/frontend-redesign/deploy/oracle/install.sh | bash
```
Lo script chiede: l'indirizzo del sito (premi Invio per usare quello gratuito
`IP-con-trattini.sslip.io`), la chiave OpenRouteService e i 4 dati di Supabase del passo 1.
Le chiavi finiscono solo nel file `.env` sulla macchina (permessi 600), mai su GitHub.
La prima volta costruisce il grafo dei mezzi: alla fine stampa `Pronto: https://…`.

## Dopo
- **Aggiornare il sito** con le ultime modifiche: rilancia lo stesso comando `curl … | bash`.
- **Stato dei servizi**: `cd ~/OpenAccessMap && sudo docker compose -f docker-compose.yml -f deploy/oracle/docker-compose.oracle.yml ps`
- **Log del ponte**: stesso comando con `logs --tail 100 web`.
- **Il database si perde?** No: Litestream lo copia su Supabase ogni 10 secondi e, se il file
  manca all'avvio, lo ripristina prima che il backend parta (provato: utenti e preferiti tornano).
- **Limiti del gratuito**: Oracle può fermare le istanze gratuite quasi inattive per settimane;
  Supabase mette in pausa i progetti gratuiti inattivi per 7 giorni (la copia resta, la
  riattivi dalla dashboard). Litestream conserva 7 giorni di storia.
