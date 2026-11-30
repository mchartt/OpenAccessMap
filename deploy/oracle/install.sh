#!/usr/bin/env bash
# Installa OpenAccessMap (backend del team + ponte + nuovo frontend) su una VM Ubuntu nuova,
# per esempio Oracle Cloud "Always Free" (Ampere A1, ARM). Rilanciabile: non distrugge nulla.
# Uso (sulla VM):  curl -fsSL https://raw.githubusercontent.com/mchartt/OpenAccessMap/feature/frontend-redesign/deploy/oracle/install.sh | bash
set -euo pipefail

REPO_URL="${REPO_URL:-https://github.com/mchartt/OpenAccessMap.git}"
BRANCH="${BRANCH:-feature/frontend-redesign}"
DIR="${DIR:-$HOME/OpenAccessMap}"
DATA=/opt/openaccessmap/data
say() { printf '\n\033[1m[oam] %s\033[0m\n' "$*"; }

say "1/6 Docker"
if ! command -v docker >/dev/null; then
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER"
fi
DOCKER="sudo docker"

say "2/6 Porte 80 e 443 nel firewall della VM"
# Le immagini Ubuntu di Oracle bloccano tutto tranne SSH con iptables. Serve ANCHE la regola
# d'ingresso nella Security List della rete virtuale (console Oracle): vedi LEGGIMI.md, passo 3.
for p in 80 443; do
  sudo iptables -C INPUT -p tcp --dport "$p" -j ACCEPT 2>/dev/null || \
    sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport "$p" -j ACCEPT
done
if command -v netfilter-persistent >/dev/null; then sudo netfilter-persistent save; fi

say "3/6 Codice"
if [ -d "$DIR/.git" ]; then git -C "$DIR" fetch -q origin "$BRANCH" && git -C "$DIR" checkout -q "$BRANCH" && git -C "$DIR" pull -q --ff-only
else git clone -q --branch "$BRANCH" "$REPO_URL" "$DIR"; fi
cd "$DIR"
sudo mkdir -p "$DATA"

say "4/6 Configurazione (.env, mai nel repository)"
if [ ! -f .env ]; then
  cp deploy/oracle/env.example .env
  chmod 600 .env
fi
setvar() { # setvar NOME "domanda" [segreto]
  local cur; cur="$(grep -E "^$1=" .env | cut -d= -f2-)"
  if [ -n "$cur" ]; then return; fi
  local v
  if [ "${3:-}" = "segreto" ]; then read -r -s -p "$2: " v < /dev/tty; echo; else read -r -p "$2: " v < /dev/tty; fi
  sed -i "s|^$1=.*|$1=${v//|/\\|}|" .env
}
if [ -z "$(grep -E '^OAM_DOMAIN=' .env | cut -d= -f2-)" ]; then
  IP="$(curl -fsS https://api.ipify.org || true)"
  SUGG="${IP//./-}.sslip.io"
  read -r -p "Indirizzo del sito [invio = $SUGG]: " d < /dev/tty
  sed -i "s|^OAM_DOMAIN=.*|OAM_DOMAIN=${d:-$SUGG}|" .env
fi
if [ -z "$(grep -E '^FLASK_SECRET_KEY=' .env | cut -d= -f2-)" ]; then
  sed -i "s|^FLASK_SECRET_KEY=.*|FLASK_SECRET_KEY=$(openssl rand -hex 32)|" .env
fi
setvar ORS_API_KEY "Chiave OpenRouteService" segreto
setvar LITESTREAM_ENDPOINT "Supabase: endpoint S3 (https://<progetto>.supabase.co/storage/v1/s3)"
setvar LITESTREAM_REGION "Supabase: regione del progetto (es. eu-central-1)"
setvar LITESTREAM_ACCESS_KEY_ID "Supabase: Access key ID"
setvar LITESTREAM_SECRET_ACCESS_KEY "Supabase: Secret access key" segreto

say "5/6 Avvio (la prima volta costruisce il grafo dei mezzi: 5-15 minuti)"
COMPOSE="$DOCKER compose -f docker-compose.yml -f deploy/oracle/docker-compose.oracle.yml"
$COMPOSE pull --ignore-buildable --quiet
$COMPOSE up -d --build

say "6/6 Attendo che il sito risponda"
DOMAIN="$(grep -E '^OAM_DOMAIN=' .env | cut -d= -f2-)"
for i in $(seq 1 120); do
  if curl -fsS "https://$DOMAIN/api/v1/health" 2>/dev/null | grep -q '"otp":true'; then
    say "Pronto: https://$DOMAIN"; exit 0
  fi
  sleep 15
done
say "Il sito non risponde ancora. Controlla: $COMPOSE ps  e  $COMPOSE logs --tail 50 web otp python-app"
exit 1
