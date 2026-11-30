#!/usr/bin/env bash
# Controllo di compatibilità frontend <-> backend, da eseguire dopo ogni integrazione upstream
# e prima di ogni commit importante del frontend.
#   1. diff del contratto statico (codice attuale vs docs/contract/backend-contract.json)
#   2. avvio stack locale reale (OTP + Flask) se non attivo
#   3. test HTTP del contratto contro il backend reale
#   4. (se presente) percorso UI Playwright: tests/compat/ui_journey.cjs
# Exit != 0 se qualcosa si rompe. Nessun dato fittizio: tutto passa dal backend vero.
set -uo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
RT="${OAM_RUNTIME:-$(dirname "$REPO")/oam-runtime}"
cd "$REPO"
FAIL=0
export PYTHONDONTWRITEBYTECODE=1  # i .pyc del backend sono tracciati da git: non riscriverli

echo "== 1. Contratto statico"
python3 ops/contract_snapshot.py --diff docs/contract/backend-contract.json || {
  echo "!! Il contratto è cambiato: valuta l'impatto, adatta il frontend, poi aggiorna lo snapshot con"
  echo "   python3 ops/contract_snapshot.py --write docs/contract/backend-contract.json"
  FAIL=1
}

echo "== 2. Stack locale"
ops/dev-up.sh || exit 1

echo "== 3. Test HTTP del contratto (backend reale)"
"$RT/venv/bin/python" tests/compat/backend_contract_test.py || FAIL=1

echo "== 3b. Test del ponte /api/v1 (backend reale)"
"$RT/venv/bin/python" -m unittest bridge.tests.test_errors bridge.tests.test_bridge_real 2>&1 | grep -E "^(Ran|OK|FAILED|FAIL:|ERROR:)" ; [ "${PIPESTATUS[0]}" -eq 0 ] || FAIL=1

if [ -d frontend/node_modules ]; then
  echo "== 3c. Frontend: tipi, lint, test unitari"
  ( cd frontend && npx tsc --noEmit && npx eslint . && npx vitest run --reporter=dot ) || FAIL=1
fi

if [ -f tests/compat/ui_journey.cjs ]; then
  echo "== 4. Percorso UI (Playwright)"
  SHOTS="$RT/screens/$(date -u +%Y%m%d-%H%M)" node tests/compat/ui_journey.cjs || FAIL=1
fi

[ $FAIL -eq 0 ] && echo "== COMPATIBILITÀ OK" || echo "== COMPATIBILITÀ: PROBLEMI RILEVATI"
exit $FAIL
