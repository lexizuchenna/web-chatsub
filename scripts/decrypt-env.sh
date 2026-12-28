#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
if [[ -z "${SOPS_AGE_KEY_FILE:-}" && -z "${SOPS_AGE_KEY:-}" ]]; then
  echo "Set SOPS_AGE_KEY_FILE to your private age key file, or SOPS_AGE_KEY in a secure shell session." >&2
  exit 1
fi
mkdir -p infra/secrets
for env_name in staging production; do
  encrypted="infra/secrets/${env_name}.env.sops"
  plain="infra/secrets/${env_name}.env"
  if [[ -f "$encrypted" ]]; then
    umask 077
    sops --decrypt --input-type dotenv --output-type dotenv "$encrypted" > "$plain.tmp"
    mv "$plain.tmp" "$plain"
    chmod 600 "$plain"
    echo "Decrypted $encrypted -> $plain"
  fi
done
