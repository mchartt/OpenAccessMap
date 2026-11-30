#!/usr/bin/env bash
# Sincronizzazione sicura con la repository ufficiale (upstream) di OpenAccessMap.
#
#   ops/upstream-sync.sh check       (default) SOLO LETTURA sul working tree:
#       fetch, nuovi commit upstream, file toccati per area, diff del CONTRATTO backend
#       (docs/contract/backend-contract.json vs upstream/main), anteprima conflitti di merge
#       sul branch di frontend. Scrive il rapporto in $OAM_RUNTIME/sync/ultimo-check.md (fuori dal repo).
#
#   ops/upstream-sync.sh integrate   Integrazione guidata (mai automatica a insaputa):
#       richiede working tree pulito; main <- upstream/main solo fast-forward; push main sul fork;
#       tag di backup del branch frontend; merge --no-ff di main nel branch frontend
#       (si ferma ai conflitti, nessun commit forzato); rigenera il contratto.
#
# Variabili: FRONTEND_BRANCH (default feature/frontend-redesign)
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
cd "$REPO"
FB="${FRONTEND_BRANCH:-feature/frontend-redesign}"
CONTRACT="docs/contract/backend-contract.json"
MODE="${1:-check}"
NOW="$(date -u +%Y-%m-%dT%H:%MZ)"

say() { printf '%s\n' "$*"; }

git remote get-url upstream >/dev/null 2>&1 || git remote add upstream https://github.com/Alberto-Pini-Polimi/OpenAccessMap.git
git fetch --quiet --prune upstream
git fetch --quiet --prune origin || say "(fetch origin fallito: continuo con upstream)"

BASE_REF="main"
NEW_COMMITS="$(git rev-list --count "$BASE_REF..upstream/main")"

report() {
  say "# Controllo upstream: $NOW"
  say
  say "- upstream/main: \`$(git rev-parse --short upstream/main)\` — $(git log -1 --format='%ad %s' --date=short upstream/main)"
  say "- main locale:   \`$(git rev-parse --short main)\`"
  say "- branch frontend: \`$FB\` @ \`$(git rev-parse --short "$FB" 2>/dev/null || echo assente)\`"
  say "- nuovi commit upstream non ancora in main: **$NEW_COMMITS**"
  say
  say "## Branch upstream"
  git for-each-ref --sort=-committerdate --format='- `%(refname:short)` — %(committerdate:short) — %(subject)' refs/remotes/upstream | grep -v HEAD
  say
  if [ "$NEW_COMMITS" -gt 0 ]; then
    say "## Nuovi commit"
    git log --format='- `%h` %ad %an: %s' --date=short "$BASE_REF..upstream/main"
    say
    say "## File toccati, per area"
    git diff --name-status "$BASE_REF...upstream/main" | awk '
      { f=$NF; area="altro";
        if (f ~ /^app\/templates\//) area="TEMPLATE (UI del backend: impatto diretto sul frontend)";
        else if (f ~ /^app\/static\//) area="STATIC (CSS/JS del backend)";
        else if (f ~ /^app\/(main|router|maps)\.py$/) area="ROTTE/ORCHESTRAZIONE (contratto)";
        else if (f ~ /^app\/DB\//) area="DATABASE (schema utenti/preferiti)";
        else if (f ~ /^app\//) area="LOGICA BACKEND";
        else if (f ~ /^data\//) area="DATI/CONFIG OTP-ORS";
        else if (f ~ /(docker|Dockerfile|entrypoint|\.sh$|requirements)/) area="INFRASTRUTTURA/ESECUZIONE";
        print area "\t" $1 " " f }' | sort | awk -F'\t' '{ if ($1!=last) { print "\n### " $1; last=$1 } print "- " $2 }'
    say
  fi

  say "## Contratto backend (rispetto al riferimento in $CONTRACT)"
  TMP="$(mktemp -d)"
  git worktree add --quiet --detach "$TMP/up" upstream/main
  mkdir -p "$TMP/up/ops" && cp ops/contract_snapshot.py "$TMP/up/ops/contract_snapshot.py"
  say '```'
  if [ -f "$CONTRACT" ]; then
    python3 "$TMP/up/ops/contract_snapshot.py" --diff "$REPO/$CONTRACT" || true
  else
    say "(nessun contratto di riferimento: eseguire integrate o contract_snapshot.py --write)"
  fi
  say '```'
  git worktree remove --force "$TMP/up"; rm -rf "$TMP"
  say

  say "## Anteprima merge upstream/main -> $FB"
  if git rev-parse --verify --quiet "$FB" >/dev/null; then
    if OUT="$(git merge-tree --write-tree --name-only --no-messages "$FB" upstream/main 2>&1)"; then
      say "Nessun conflitto previsto."
    else
      say "CONFLITTI PREVISTI nei file:"
      echo "$OUT" | tail -n +2 | sed 's/^/- /'
    fi
    say
    say "File modificati dal frontend che il backend tocca anche (attenzione):"
    comm -12 <(git diff --name-only "$(git merge-base "$FB" upstream/main)" "$FB" | sort) \
             <(git diff --name-only "$(git merge-base "$FB" upstream/main)" upstream/main | sort) | sed 's/^/- /' || true
  fi
}

case "$MODE" in
  check)
    RT="${OAM_RUNTIME:-$(dirname "$REPO")/oam-runtime}"
    mkdir -p "$RT/sync"
    report | tee "$RT/sync/ultimo-check.md"
    ;;
  integrate)
    if [ -n "$(git status --porcelain)" ]; then
      say "ERRORE: working tree non pulito. Fai commit o stash prima di integrare."; exit 1
    fi
    START="$(git branch --show-current)"
    say "1) main <- upstream/main (solo fast-forward)"
    git checkout --quiet main
    git merge --ff-only upstream/main || { say "ERRORE: main ha commit propri, non faccio merge. Indaga."; git checkout --quiet "$START"; exit 1; }
    git push --quiet origin main || say "(push di main sul fork non riuscito: riprovare)"
    say "2) backup del branch frontend"
    git checkout --quiet "$FB"
    TAG="backup/pre-sync-$(date -u +%Y%m%d-%H%M)"
    git tag "$TAG"
    say "   tag creato: $TAG (ripristino: git reset --hard $TAG)"
    say "3) merge main -> $FB (--no-ff, si ferma ai conflitti)"
    if git merge --no-ff --no-edit -m "Integra upstream/main ($(git rev-parse --short main)) nel frontend" main; then
      python3 ops/contract_snapshot.py --write "$CONTRACT" >/dev/null
      if [ -n "$(git status --porcelain "$CONTRACT")" ]; then
        git add "$CONTRACT"
        git commit --quiet -m "Aggiorna snapshot del contratto backend dopo integrazione upstream"
      fi
      say "Merge riuscito. Prossimi passi: ops/compat-check.sh (test di compatibilità), poi aggiorna docs/memoria."
    else
      say "CONFLITTI: risolvili preservando il lavoro di frontend, poi 'git commit'."
      say "Per annullare: git merge --abort"
      exit 2
    fi
    ;;
  *) say "uso: $0 [check|integrate]"; exit 64;;
esac
