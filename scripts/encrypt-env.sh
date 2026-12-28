#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
mkdir -p infra/secrets
for env_name in staging production; do
  plain="infra/secrets/${env_name}.env"
  encrypted="infra/secrets/${env_name}.env.sops"
  if [[ -f "$plain" ]]; then
    sops --encrypt --input-type dotenv --output-type dotenv "$plain" > "$encrypted.tmp"
    mv "$encrypted.tmp" "$encrypted"
    chmod 644 "$encrypted"
    echo "Encrypted $plain -> $encrypted"
  fi
done
