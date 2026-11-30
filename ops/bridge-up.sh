#!/usr/bin/env bash
# Avvia il ponte (bridge/wsgi.py: /api/v1 + /classic + frontend/dist) su :5100, in background.
# Il backend del team resta anche su :5000 (ops/dev-up.sh) per i test del contratto originale.
# Uso: ops/bridge-up.sh   (richiede ops/dev-up.sh già eseguito: OTP e virtualenv)
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
RT="${OAM_RUNTIME:-$(dirname "$REPO")/oam-runtime}"
PORT="${OAM_PORT:-5100}"
if curl -s -o /dev/null --max-time 2 "http://127.0.0.1:$PORT/api/v1/health"; then
  echo "[bridge-up] già attivo su :$PORT"; exit 0
fi
if [ -f "$REPO/.env" ]; then set -a; . "$REPO/.env"; set +a; fi
( cd "$REPO" && exec env ORS_API_KEY="${ORS_API_KEY:-proxy-injected}" OTP_URL="http://localhost:${OTP_PORT:-8080}/otp/transmodel/v3" \
    DATABASE_PATH="$RT/data/database.db" FLASK_SECRET_KEY="${FLASK_SECRET_KEY:-dev-local-only}" OAM_ENV=development PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 "$RT/venv/bin/python" -m bridge.wsgi --port "$PORT" ) > "$RT/logs/bridge.log" 2>&1 < /dev/null &
echo $! > "$RT/bridge.pid"; disown
for i in $(seq 1 30); do
  curl -s -o /dev/null --max-time 2 "http://127.0.0.1:$PORT/api/v1/health" && { echo "[bridge-up] pronto: http://127.0.0.1:$PORT"; exit 0; }
  sleep 1
done
echo "[bridge-up] ERRORE: vedi $RT/logs/bridge.log"; exit 1
