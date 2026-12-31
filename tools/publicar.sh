#!/usr/bin/env bash
# Envia main e as branches e abre os PRs que faltam. Nunca força envio nem faz merge.
set -euo pipefail
cd "$(dirname "$0")/.."

gh auth status >/dev/null || { echo "gh sem acesso ao GitHub." >&2; exit 1; }
git fetch origin

if git rev-parse -q --verify origin/main >/dev/null && git merge-base --is-ancestor main origin/main; then
  echo "main já está no GitHub."
else
  git push origin main || { echo "Envio da main recusado: falta acesso ou o GitHub tem outra versão. Parei aqui." >&2; exit 1; }
fi

falhas=0
for b in $(git for-each-ref --format='%(refname:short)' refs/heads); do
  [ "$b" = main ] && continue
  [ "$(git rev-list --count "origin/main..$b")" -gt 0 ] || continue
  # Branch que já teve PR encerrado não volta sozinha.
  estado=$(gh pr list --head "$b" --state all --json state --jq '.[0].state // ""')
  case "$estado" in MERGED|CLOSED) echo "$b: PR já encerrado, pulei."; continue;; esac

  if ! texto=$(git show "$b:docs/pr/${b//\//-}.md" 2>/dev/null); then
    echo "$b: falta docs/pr/${b//\//-}.md, pulei." >&2; falhas=1; continue
  fi
  git push -u origin "$b" || { echo "$b: envio recusado." >&2; falhas=1; continue; }
  [ "$estado" = OPEN ] && { echo "$b: PR atualizado."; continue; }
  titulo=$(head -n1 <<<"$texto"); titulo=${titulo#\# }
  gh pr create --base main --head "$b" --title "$titulo" --body "$(tail -n +2 <<<"$texto")" || falhas=1
done
exit "$falhas"
