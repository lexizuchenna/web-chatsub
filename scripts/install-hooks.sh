#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
mkdir -p .git/hooks
cat > .git/hooks/pre-commit <<'HOOK'
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
# Encrypt approved env source files if present, then stage encrypted outputs.
if [[ -f infra/secrets/staging.env || -f infra/secrets/production.env ]]; then
  ./scripts/encrypt-env.sh
  git add infra/secrets/staging.env.sops infra/secrets/production.env.sops 2>/dev/null || true
  git restore --staged infra/secrets/staging.env infra/secrets/production.env 2>/dev/null || true
fi
./scripts/check-secrets.sh
HOOK
chmod +x .git/hooks/pre-commit scripts/encrypt-env.sh scripts/decrypt-env.sh scripts/check-secrets.sh scripts/install-hooks.sh
echo "Pre-commit hook installed."
