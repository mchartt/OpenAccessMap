#!/usr/bin/env bash
# Avvia OpenAccessMap in locale SENZA Docker e SENZA modificare il backend.
#   - OTP 2.7.0 (stessa versione di docker-compose.yml) come jar Java
#   - Flask (app/main.py) in un virtualenv Python
# I file di runtime (venv, jar, grafo, DB, log) vivono FUORI dal repository,
# in $OAM_RUNTIME (default: cartella "oam-runtime" accanto al repository).
#
# Uso: ops/dev-up.sh [--rebuild-graph]
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
RT="${OAM_RUNTIME:-$(dirname "$REPO")/oam-runtime}"
OTP_VERSION="$(grep -oE 'opentripplanner/opentripplanner:[0-9.]+' "$REPO/docker-compose.yml" | head -1 | cut -d: -f2)"
OTP_VERSION="${OTP_VERSION:-2.7.0}"
OTP_JAR="$RT/otp/otp-shaded-$OTP_VERSION.jar"
GRAPH="$RT/otp/graph"
OTP_PORT="${OTP_PORT:-8080}"
FLASK_PORT=5000   # fissata in app/main.py
mkdir -p "$RT/otp" "$RT/data" "$RT/logs"

log() { printf '[dev-up] %s\n' "$*"; }

# 1. Python venv + dipendenze del backend (requirements.txt è la fonte di verità)
if [ ! -x "$RT/venv/bin/python" ]; then
  log "Creo virtualenv in $RT/venv"
  python3 -m venv "$RT/venv"
fi
REQ_HASH="$(sha256sum "$REPO/app/requirements.txt" | cut -c1-16)"
if [ "$(cat "$RT/venv/.req-hash" 2>/dev/null)" != "$REQ_HASH" ]; then
  log "Installo/aggiorno dipendenze Python (requirements.txt cambiato)"
  "$RT/venv/bin/pip" install -q -r "$REPO/app/requirements.txt"
  echo "$REQ_HASH" > "$RT/venv/.req-hash"
fi

# 2. OTP jar (versione letta da docker-compose.yml, così segue gli aggiornamenti del team)
if [ ! -s "$OTP_JAR" ]; then
  log "Scarico OTP $OTP_VERSION"
  curl -fsSL -o "$OTP_JAR.part" "https://repo1.maven.org/maven2/org/opentripplanner/otp-shaded/$OTP_VERSION/otp-shaded-$OTP_VERSION.jar"
  mv "$OTP_JAR.part" "$OTP_JAR"
fi

# 3. Grafo OTP: ricostruito se manca, se richiesto, o se i dati/config del repo sono cambiati
SRC="$REPO/data/OTP_data"
DATA_HASH="$(cat "$SRC"/staging/* "$SRC"/build-config.json "$SRC"/otp-config.json "$SRC"/router-config.json | sha256sum | cut -c1-16)-$OTP_VERSION"
if [ "${1:-}" = "--rebuild-graph" ] || [ ! -s "$GRAPH/graph.obj" ] || [ "$(cat "$GRAPH/.data-hash" 2>/dev/null)" != "$DATA_HASH" ]; then
  log "Costruisco il grafo OTP (1-3 minuti, ~6 GB RAM)"
  rm -rf "$GRAPH" && mkdir -p "$GRAPH"
  cp "$SRC"/staging/* "$SRC"/build-config.json "$SRC"/otp-config.json "$SRC"/router-config.json "$GRAPH/"
  JAVA_TOOL_OPTIONS="-Xmx${OTP_XMX:-6g}" java -jar "$OTP_JAR" --build --save "$GRAPH" > "$RT/logs/otp-build.log" 2>&1
  echo "$DATA_HASH" > "$GRAPH/.data-hash"
fi
cp -f "$SRC/router-config.json" "$SRC/otp-config.json" "$GRAPH/"

# 4. Chiave ORS: .env del repo (gitignored) oppure segreto iniettato dal proxy (cloud)
if [ -f "$REPO/.env" ]; then set -a; . "$REPO/.env"; set +a; fi
if [ -z "${ORS_API_KEY:-}" ]; then
  log "ORS_API_KEY assente: uso un segnaposto (funziona solo se un proxy inietta la chiave, es. sessione cloud)"
  ORS_API_KEY="proxy-injected"
fi

# 5. Avvio servizi in background (idempotente)
port_up() { curl -s -o /dev/null --max-time 2 "http://localhost:$1/" ; }
if ! port_up "$OTP_PORT"; then
  log "Avvio OTP su :$OTP_PORT"
  ( cd "$RT/otp" && exec env JAVA_TOOL_OPTIONS="-Xmx${OTP_XMX:-6g}" java -jar "$OTP_JAR" --load --port "$OTP_PORT" "$GRAPH" ) \
      > "$RT/logs/otp.log" 2>&1 < /dev/null &
  echo $! > "$RT/otp.pid"; disown
fi
if ! port_up "$FLASK_PORT"; then
  log "Avvio Flask su :$FLASK_PORT"
  ( cd "$REPO" && exec env ORS_API_KEY="$ORS_API_KEY" OTP_URL="http://localhost:$OTP_PORT/otp/transmodel/v3" \
      DATABASE_PATH="$RT/data/database.db" FLASK_SECRET_KEY="${FLASK_SECRET_KEY:-dev-local-only}" PYTHONUNBUFFERED=1 \
      "$RT/venv/bin/python" app/main.py ) > "$RT/logs/flask.log" 2>&1 < /dev/null &
  echo $! > "$RT/flask.pid"; disown
fi

for i in $(seq 1 60); do
  if port_up "$OTP_PORT" && port_up "$FLASK_PORT"; then
    log "Pronto: http://localhost:$FLASK_PORT  (OTP debug UI: http://localhost:$OTP_PORT)"
    log "Log: $RT/logs/   DB locale: $RT/data/database.db"
    exit 0
  fi
  sleep 3
done
log "ERRORE: servizi non pronti entro 3 minuti. Vedi $RT/logs/"
exit 1
