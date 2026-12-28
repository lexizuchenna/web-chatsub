# ChatSub Overall Project Workflow

Status: build workflow baseline, 2026-12-28.

## Build rule

Build in stages and batches. Do not compile everything at once. Each batch must pass its exit checks before the next batch starts.

Order:

1. Servers, DNS, secrets and CI/CD.
2. Core independent services.
3. Core main product services.
4. Web independent components.
5. Web pages and admin.
6. Connect core and web.
7. Assistant independent services.
8. Assistant chat and AI flow.
9. Connect assistant to core.
10. Hardening, legal, support and launch readiness.

Core and web can connect and launch in controlled beta before AI chat is complete, provided standards below are met.

## Standards that apply everywhere

- Money: integer kobo only, no floats.
- IDs: CUID internal primary keys, slug or public reference for public lookup.
- Time: UTC in database, Africa/Lagos display and reporting.
- API: `/v1` from start.
- Errors: RFC 9457 Problem Details plus `code`, `requestId` and field errors.
- Config: `constants/config`, JSON validated by Zod or Pydantic.
- Secrets: SOPS with age, pre-commit hooks, CI secret scan, plain env files never committed.
- Branches: direct push to `staging` while solo, `main` only through passed PR.
- Health: one cached `/health` endpoint per service.
- Logs: structured, no secrets, retained one month locally, then archived to R2.
- Tests: unit, integration, contract and smoke tests per repo.
- AI: interprets language only, never touches data directly, confirmed action goes through standard core API format.

## Stage 0: Project setup

Batch 0.1: Local structure

- Create `~/CODES/chatsub`.
- Create only repo folders inside parent: `core`, `web`, `assistant`.
- Parent folder is only a local container and is not pushed as one repo.
- Each repo owns its own `docs`, `infra`, `scripts` and `.github` folders inside its main folder.
- Place total project design and overall workflow copies in each repo under `docs`, with repo-specific design and workflow beside them.
- Confirm local Node v24+, pnpm, Python 3.14, uv, Postgres 18, Git, SOPS and age.

Exit check: local tools report correct versions.

Batch 0.2: GitHub setup

- Create private repos: `core-api-chat`, `web-chatsub`, `assistant-chatsub`.
- Create `staging` and `main` branches.
- Protect `main`: PR required, CI required, no direct push, no force push.
- Allow direct push to `staging` while solo.
- Add repo secrets placeholders for deploy and SOPS age key.

Exit check: test PR cannot merge to `main` with failing CI.

Batch 0.3: Secrets setup

- Generate age key pair.
- Store private key in password manager and GitHub Actions secrets.
- Commit age public key config.
- Create `.env.example` files with dummy values.
- Create encrypted staging and production env files with SOPS.
- Add pre-commit hooks: block plain env files, scan secrets, encrypt approved env source, stage encrypted file.
- Create local decrypt recovery script.

Exit check: plain `.env` commit is blocked, encrypted `.env.sops` commit passes, decrypt script restores local env with `600` permissions.

## Stage 1: Servers and CI/CD first

Batch 1.1: Oracle core host

- Confirm existing Oracle micro SSH access.
- Harden SSH, firewall, fail2ban or equivalent, automatic security updates.
- Install Node v24+, pnpm, Caddy, Git, SOPS, age and required system tools.
- Create service users and folders for staging and production.
- Create systemd units for core API and worker, staging and production.
- Configure log rotation.

Exit check: SSH works, Caddy serves health placeholder over HTTPS, systemd services restart on boot.

Batch 1.2: Oracle Postgres host

- Create second Oracle micro in London.
- Install Postgres 18 only.
- Tune Postgres for 1GB RAM.
- Create staging and production databases and separate DB users.
- Restrict DB access to core host private network and admin SSH tunnel.
- Configure pgBackRest to Cloudflare R2 bucket `chatsub`.
- Run first backup and restore test into staging or restore database.

Exit check: core host can connect privately, public internet cannot connect to Postgres, backup and restore test pass.

Batch 1.3: GCP assistant host

- Create GCP e2-micro in `us-east1-b`.
- Install Python 3.14, uv, Caddy, Git, SOPS and age.
- Create service users and folders for staging and production.
- Create systemd units for assistant staging and production.
- Configure firewall for HTTPS and SSH only.
- Configure log rotation.

Exit check: assistant health placeholder serves over HTTPS, service restarts on boot.

Batch 1.4: DNS

- Point temporary subdomains under `cs.retospotless.co.uk`:
  - `cs` to Vercel web.
  - `admin.cs` to Vercel admin.
  - `api.cs` to Oracle core.
  - `node.cs` to Oracle core.
  - `ai.cs` to GCP assistant.
  - `webhook.cs` to Oracle core webhook ingress.
  - Test subdomains for staging where needed.
- Verify HTTPS certificates through Caddy or Vercel.

Exit check: all hostnames resolve and HTTPS works.

Batch 1.5: CI/CD pipelines

- Core pipeline: install, lint, typecheck, tests, migration check, build, secret scan, dependency audit, deploy staging from `staging`, deploy production from `main` after PR.
- Web pipeline: install, lint, typecheck, tests, build, secret scan, dependency audit, Vercel staging and production deploys.
- Assistant pipeline: install with uv, lint, format check, type check, tests, secret scan, dependency audit, deploy staging and production.
- Deploy steps decrypt SOPS env in GitHub Actions only, write server env with `600`, restart systemd, run health and smoke checks, rollback on failure.

Exit check: empty skeleton service deploys to staging and production health endpoints.

## Stage 2: Core build

Follow `01-core-workflow.md`.

Core must first build independent services: config, constants, errors, logging, database, auth primitives, email, SMS adapter, OTP, API keys, slug, money, idempotency, health and seed system.

Then build main services: users, wallet, catalog, providers, purchases, Paystack, withdrawals, reseller API, admin APIs, assistant quote and action endpoints.

Exit check: core staging passes auth, wallet, catalog, mock purchase, Paystack test funding, withdrawal fee modes, reseller API key isolation and assistant quote contract tests.

## Stage 3: Web build

Follow `02-web-workflow.md`.

Web must first build independent components: design tokens, layout, buttons, inputs, tables, modals, toasts, money formatting, date formatting, API client, auth guards, error rendering and form primitives.

Then build pages: public site, auth, dashboard, wallet, buy flow, transactions, withdrawal, reseller API keys, admin.

Exit check: web staging connects to core staging, mobile-first flows pass, admin RBAC UI matches core permissions.

## Stage 4: Connect core and web

Batch 4.1: Contract lock

- Freeze core OpenAPI for web-used endpoints.
- Generate or update web API client types.
- Confirm error codes, transaction states, slug routes and money fields.

Batch 4.2: Staging integration

- Connect web staging to core staging.
- Test signup, login, OTP, wallet funding test mode, catalog, mock purchase, transaction history, withdrawal preview and admin price edit.
- Test refresh token rotation and logout.
- Test reseller test and live key separation in staging-safe mode.

Batch 4.3: Controlled beta readiness

- Legal pages drafted.
- Support email and Tawk.to configured.
- Backup restore test passed.
- Provider small live tests planned or completed with strict limits.
- Admin alerts active.

Exit check: core and web can run controlled beta without assistant.

## Stage 5: Assistant build

Follow `03-assistant-workflow.md`.

Assistant must first build independent services: config, constants, logging, health, core client, signed request helper, deterministic parser, Pydantic schemas, conversation state, channel adapters and AI adapter.

Then build Telegram flow, WhatsApp flow, account linking, quote confirmation, OTP step-up and confirmed action execution.

Exit check: Telegram staging purchase works through core quote and confirmed action. WhatsApp staging webhook and template flow pass Meta checks.

## Stage 6: Connect assistant to core

Batch 6.1: Contract lock

- Freeze `InterpretedIntent`, `AssistantQuoteRequest`, `AssistantQuoteResponse`, `AssistantConfirmedActionRequest` and `AssistantActionResponse`.
- Contract tests pass in core and assistant repos.

Batch 6.2: Staging integration

- Link test Telegram account to staging user.
- Buy data and airtime through mock provider.
- Test clarification, cancellation, expired quote, reused nonce, low balance and provider failure.
- Test cash withdrawal from chat with OTP always required.
- Test WhatsApp service window and template messages.

Batch 6.3: Production readiness

- Live Telegram bot and WhatsApp number configured.
- AI usage cost dashboard visible in admin.
- Chat support handoff process ready.
- Rate limits and fraud limits active.

Exit check: assistant production can execute confirmed actions only through core standard format.

## Stage 7: Hardening and launch

- Provider live tests: Peyflex, ClubKonnect, VTU Agent when account exists, VTpass for bills.
- Paystack DVA live validation flow tested with consent.
- Withdrawal live transfer tested with small amount and review path.
- Reseller API documentation published.
- Legal documents finalised with Nigerian legal review.
- NDPA privacy and data retention process ready.
- Backup restore test repeated.
- Load test core purchase path and DB queries.
- Incident runbook: provider down, Paystack webhook failure, DB down, assistant down, leaked key, failed withdrawal.
- Domain migration plan from `cs.retospotless.co.uk` to final domain tested in staging config.

Exit check: public launch checklist signed off by Uche.

## Repo boundary rule

`~/CODES/chatsub` is only a local parent container. It is not a Git repo and is not pushed.

Pushed repos are only:

- `~/CODES/chatsub/core` to `core-api-chat`
- `~/CODES/chatsub/web` to `web-chatsub`
- `~/CODES/chatsub/assistant` to `assistant-chatsub`

Therefore `docs`, `infra`, `scripts` and `.github` must live inside each repo folder. No shared parent-level docs, infra or scripts are allowed as project dependencies. Shared standards are copied into each repo docs or generated from core contract where applicable.


## No-src structure rule

No `src` folder in any repo. Web uses standard Next.js plus Tailwind setup without `src`, with `app`, `components`, `constants`, `lib`, `hooks` and `public` at repo root. Core and assistant follow same root-level style, with code folders such as `app`, `constants`, `modules` or `channels`, `services` or `core_client`, `db` where applicable, `tests`, `docs`, `infra`, `scripts` and `.github` at repo root.
