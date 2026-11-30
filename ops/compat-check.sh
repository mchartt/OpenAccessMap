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

if [ -f tests/compat/ui_journey.cjs ]; then
  echo "== 4. Percorso UI (Playwright)"
  SHOTS="$RT/screens/$(date -u +%Y%m%d-%H%M)" node tests/compat/ui_journey.cjs || FAIL=1
fi

[ $FAIL -eq 0 ] && echo "== COMPATIBILITÀ OK" || echo "== COMPATIBILITÀ: PROBLEMI RILEVATI"
exit $FAIL
