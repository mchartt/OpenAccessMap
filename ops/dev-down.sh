#!/usr/bin/env bash
# Ferma i servizi avviati da ops/dev-up.sh e ops/bridge-up.sh.
set -uo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
RT="${OAM_RUNTIME:-$(dirname "$REPO")/oam-runtime}"
for svc in bridge flask otp; do
  if [ -f "$RT/$svc.pid" ] && kill "$(cat "$RT/$svc.pid")" 2>/dev/null; then
    echo "[dev-down] fermato $svc"
  fi
  rm -f "$RT/$svc.pid"
done
# fallback per processi avviati a mano
pkill -f "[v]env/bin/python app/main.py" 2>/dev/null || true
pkill -f "[v]env/bin/python -m bridge.wsgi" 2>/dev/null || true
pkill -f "[o]tp-shaded-.*--load" 2>/dev/null || true
