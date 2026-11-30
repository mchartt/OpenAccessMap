#!/usr/bin/env bash
# Eseguito automaticamente all'avvio di ogni sessione Claude Code (vedi .claude/settings.json).
# SOLO LETTURA: fetch + confronto con upstream. Non fa merge, non avvia servizi.
# Stampa un riassunto breve; il rapporto completo va in $OAM_RUNTIME/sync/ultimo-check.md.
REPO="$(cd "$(dirname "$0")/.." && pwd)"
RT="${OAM_RUNTIME:-$(dirname "$REPO")/oam-runtime}"
cd "$REPO" || exit 0
if ! timeout 90 ops/upstream-sync.sh check > /dev/null 2>&1; then
  echo "[OAM] Controllo upstream non riuscito (rete?). Eseguire a mano: ops/upstream-sync.sh check"
  exit 0
fi
R="$RT/sync/ultimo-check.md"
N="$(grep -oE 'non ancora in main: \*\*[0-9]+' "$R" | grep -oE '[0-9]+$')"
C="$(grep -m1 -oE 'CONTRATTO (INVARIATO|CAMBIATO)' "$R")"
M="$(grep -m1 -E 'Nessun conflitto previsto|CONFLITTI PREVISTI' "$R")"
echo "[OAM] Upstream: ${N:-?} nuovi commit su upstream/main | ${C:-contratto ?} | merge: ${M:-?}"
echo "[OAM] Branch corrente: $(git branch --show-current). Rapporto: $R"
if [ "${N:-0}" != "0" ] || [ "$C" = "CONTRATTO CAMBIATO" ]; then
  echo "[OAM] AZIONE RICHIESTA: seguire docs/memoria/procedura-sync.md (analisi -> integrate -> compat-check -> adattamento frontend)."
fi
