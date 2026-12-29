#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
staged=$(git diff --cached --name-only --diff-filter=ACM)
blocked=0
while IFS= read -r file; do
  [[ -z "$file" ]] && continue
  case "$file" in
    .env.example|infra/secrets/*.env.sops) ;;
    .env|.env.*|infra/secrets/*.env|*.agekey|age-key.txt)
      echo "Blocked plain secret file staged: $file" >&2
      blocked=1
      ;;
  esac
done <<< "$staged"
if [[ $blocked -ne 0 ]]; then exit 1; fi
# Scan staged content, excluding encrypted sops files and this script.
pattern='(sk_''live_|sk_''test_|AGE-SECRET''-KEY-|BEGIN (RSA |OPENSSH |EC )?PRIVATE'' KEY|postgres(ql)?://[^[:space:]]+:[^[:space:]@]+@|xox[baprs]-|gh''p_[A-Za-z0-9]{20,}|github_''pat_)'
while IFS= read -r file; do
  [[ -z "$file" ]] && continue
  case "$file" in infra/secrets/*.env.sops|scripts/check-secrets.sh|.env.example) continue;; esac
  if git show ":$file" 2>/dev/null | grep -Eiq "$pattern"; then
    echo "Possible secret found in staged file: $file" >&2
    exit 1
  fi
done <<< "$staged"
