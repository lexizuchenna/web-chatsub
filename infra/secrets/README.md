# Secrets

Plain files `staging.env` and `production.env` stay local only and are gitignored.
Encrypted files `staging.env.sops` and `production.env.sops` are committed.
Never commit plain env files or the age private key.
