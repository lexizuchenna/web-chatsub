# ChatSub Total Project System Design

Status: approved design baseline, 2026-12-27. No application code written yet.

## 1. Purpose

ChatSub is a VTU platform where customers fund a wallet and buy data, airtime, electricity and cable TV through a website, Telegram and WhatsApp. The same customer account links across web and chat. Chat purchases require explicit confirmation and execute only through the core API.

The project also grows Uche's Python knowledge through a real Python assistant service.

## 2. Goals

- Sell data and airtime first, with electricity and cable in the architecture.
- Keep wallet money correct with immutable ledger entries and idempotency.
- Bundle Peyflex, VTU Agent and ClubKonnect behind provider adapters, choosing cheapest reliable route with safe fallback.
- Use VTpass for electricity and cable.
- Fund wallets through Paystack Dedicated Virtual Accounts, with Paystack Checkout as an option.
- Support customer, reseller, admin and super-admin account types.
- Support Telegram first and WhatsApp through direct Meta WhatsApp Cloud API.
- Start on free or low-cost hosting without making production unsafe.
- Keep test and production environments separate.
- Cash withdrawal and public reseller API are in scope from the start, with limits, review, API key isolation and Paystack transfer flow tested before live money moves.

## 3. Non-goals for skeleton

- No local LLM.
- No MongoDB.
- No Docker on 1GB hosts.
- No unofficial WhatsApp automation.

## 4. Repositories

Project parent folder on Uche's laptop: `~/CODES/chatsub`.

| Local folder | GitHub repo | Responsibility |
| --- | --- | --- |
| `core` | `core-api-chat` | Fastify core API, worker, wallet, providers, Paystack, admin APIs, public API |
| `web` | `web-chatsub` | Next.js customer website and admin interface |
| `assistant` | `assistant-chatsub` | Python FastAPI Telegram and WhatsApp assistant |

All repos are private and owned by Uche. Other folders such as `docs`, `infra` and `scripts` can be added when needed.

## 5. Runtime architecture

```text
Customer browser
  -> Vercel Next.js web
  -> Oracle micro 1: Fastify core API + worker
  -> Oracle micro 2: Postgres 18 only
  -> Paystack, VTU providers, VTpass, Zoho SMTP

Telegram / WhatsApp
  -> GCP e2-micro: Python FastAPI assistant
  -> OpenAI GPT-6 Luna for messy natural language only
  -> Oracle micro 1: Fastify core API
  -> Oracle micro 2: Postgres 18 only

Backups, WAL archive, log archive, receipts, exports
  -> Cloudflare R2 bucket: chatsub
```

Hosting:

- Web and admin: Vercel.
- Core API and worker: Oracle micro 1 in London.
- Postgres: alone on Oracle micro 2 in London, needs creation.
- Assistant: GCP e2-micro in `us-east1-b`, needs creation.
- Object storage: Cloudflare R2 bucket `chatsub`.

Temporary domain base: `cs.retospotless.co.uk`.

- `cs.retospotless.co.uk`: web
- `admin.cs.retospotless.co.uk`: admin
- `api.cs.retospotless.co.uk`: public API surface of core API
- `node.cs.retospotless.co.uk`: trusted core API surface
- `ai.cs.retospotless.co.uk`: assistant
- `webhook.cs.retospotless.co.uk`: webhook ingress

Domain values come from env or config. Final domain migration should be DNS, env changes and provider webhook updates.

## 6. Environments

Environments: local development, staging, production.

- Local dev uses Uche's local Postgres 18, no Docker.
- Staging and production use separate databases, DB users, env files, service processes, ports, Paystack keys and provider modes.
- `staging` branch deploys to staging. Uche can push directly while solo.
- `main` branch is live. It updates only through passed pull request with CI green.
- Test API keys touch only test data and mock or sandbox providers. Live API keys touch only production.
- API key environment comes from the key record, never from client input.

## 7. Core design rules

- One owner for money: core API.
- AI never buys directly, invents price, checks balance as truth or decides transaction success.
- Assistant extracts intent, validates, confirms with exact core data, then calls core API.
- Wallet balance changes only through immutable ledger entries.
- Money is integer kobo everywhere. No floats.
- Internal primary keys are CUIDs. Public records are fetched by slug or public reference.
- Store timestamps in UTC. Display and report in Africa/Lagos.
- API versioning starts at `/v1`.
- Error format follows RFC 9457 Problem Details plus ChatSub `code`, `requestId` and field errors.
- Fallback to another VTU provider only after definite failure before delivery. Pending or unknown results are queried and reconciled first.

## 8. Data design

Postgres 18 is the single main database.

Schemas:

- `core`: users, roles, wallets, ledger, payments, plans, providers, transactions, withdrawals, refunds, audit logs.
- `chat`: linked chat accounts, conversations, messages, pending confirmations.
- `ai`: extractions, model usage, validation results.
- `ops`: webhook inbox, notifications, alerts, health snapshots, log archive metadata, retention settings.

Key separations:

- Canonical customer plans are separate from provider offers.
- Customer selling price is separate from provider cost.
- Provider performance rollups drive routing unless admin pins a provider.
- Raw webhook, provider, chat and AI payloads are stored with signature or source metadata, then archived to R2 after retention window.

## 9. Auth and security

- In-house auth: email plus OTP, email plus password, phone plus OTP.
- Access token: 15 minutes. Refresh token: 30 days, rotating, reuse detection.
- Secure HTTP-only cookies for web and admin where browser flow allows.
- CSRF protection for cookie-authenticated mutations.
- Argon2id for password and transaction PIN hashes.
- OTP: email first, SMS later, purpose-bound, hashed, short expiry, attempt limits, resend cooldown.
- Transaction PIN only on web or app. Never typed into WhatsApp or Telegram.
- Chat purchase security: linked account, confirmation button, expiry, nonce, limits and risk-based OTP step-up.
- Admin RBAC: one super-admin, other admins restricted in UI and backend, step-up OTP for sensitive actions.
- API keys: test keys can be shown again, live keys shown once. Store hash and prefix, scopes, expiry, rate limits, revocation and audit logs.
- Assistant-to-core calls use signed service authentication, timestamp, nonce, replay protection and idempotency keys.
- Secrets use SOPS with age encryption, pre-commit hooks, CI secret scan and root-only server env files.

## 10. Payments and providers

Payments:

- Paystack Dedicated Virtual Accounts for wallet funding.
- Paystack Checkout as an option.
- Minimum wallet funding: ₦100.
- Cash withdrawals are built now. Minimum withdrawal is ₦1,000. Fee mode is config-selected as either percent or fixed fee, exactly one mode active. Starting mode is fixed fee of ₦100. Percent mode is also built in for later switch. Limits and review thresholds apply.
- DVA validation follows Paystack docs. BVN is never collected in chat.

Providers:

- Peyflex, VTU Agent and ClubKonnect for VTU services through adapters.
- VTpass for electricity and cable.
- Only ClubKonnect and Peyflex account exists so far. Uche will open the others.
- Provider routing score uses success rate, latency, cost, margin, refund speed, balance sufficiency, recent failures, catalog freshness and manual priority.
- Admin can toggle providers, pin main provider, toggle plans and provider offers, set low-balance thresholds and force sync or balance checks.

## 11. Deployment and operations

- No Docker on 1GB hosts at skeleton stage.
- GitHub Actions builds, deploys over SSH, restarts systemd services, runs health and smoke checks, rolls back on failure.
- Caddy handles HTTPS reverse proxy where needed.
- Vercel deploys web.
- One cached `/health` endpoint per service.
- Structured logging, no Sentry now. Logs retained locally for one month, then archived to R2 with admin-only link metadata.
- Postgres backup through pgBackRest to R2 with WAL archiving, encryption, retention, restore tests and alerts.
- Backup restore owner: Uche.

## 12. Testing strategy

- Unit tests: money, fees, slugs, auth tokens, OTP, routing score, error format.
- Integration tests: ledger transactions, idempotency, refresh rotation, API key isolation, webhook deduplication, provider fallback with mocks.
- Contract tests: assistant to core, web client to OpenAPI.
- Smoke tests: health, login page, catalog read, mock purchase, Telegram test webhook.
- Manual staging checks: Paystack test funding, DVA test flow, mock provider failure, refund flow, backup restore.

## 13. Legal and support readiness

Legal documents recorded for implementation: Terms of Service, Privacy Policy, Refund and Reversal Policy, Wallet Terms, KYC and AML Policy, Acceptable Use Policy, Reseller and API Terms, Cookie Policy if needed, Data Retention and Deletion Policy, Complaints Policy, provider dependency notice and consent notices.

CAC and tax are verified. CBN-regulated payment activity runs through Paystack. ChatSub still keeps merchant KYC, AML, fraud, refund and record duties.

Support: email as official record, Tawk.to first for website chat, Tidio later if needed.

## 14. Scaling path

1. Cache public catalog and price reads.
2. Keep API and worker processes separate with bounded concurrency.
3. Add PgBouncer if DB connections grow.
4. Upgrade database first when swap, CPU, latency, disk or wallet volume triggers hit.
5. Move core or DB to Oracle A1 or paid VPS.
6. Add Redis or proper queue when Postgres-backed jobs become limiting.
7. Add read replica for reporting.
8. Offload only read-heavy cacheable endpoints to serverless.

## 15. Open setup items

- Create second Oracle micro for Postgres.
- Create GCP e2-micro for assistant.
- Set SSH for Oracle DB and GCP assistant.
- Create R2 access keys through secret storage.
- Create private GitHub repos and branch protection.
- Fill backup config values.
- Provide staging keys through SOPS or local env: Paystack test, Zoho SMTP, Telegram test bot, OpenAI.

## 16. Cash withdrawal design

Cash withdrawal is built now, not postponed.

Rules:

- Minimum withdrawal: ₦1,000.
- Fee mode is selected in config as exactly one of `percent` or `fixed`.
- Starting fee mode: `fixed`, fee ₦100.
- Percent mode is built in from the start and can be selected later by config change.
- Fee calculation uses integer kobo. Percent mode must define rounding rule in config and tests.
- User sees gross amount, fee, net amount and destination bank before confirmation.
- Withdrawal destination must match verified account name where possible.
- Core places wallet hold, creates withdrawal record and ledger entries before Paystack transfer.
- Paystack transfer uses idempotency reference. Failed transfer reverses hold back to wallet.
- Limits apply per transaction, per day and by account tier. Review threshold sends withdrawal to admin review.
- Cooling period after card funding, new bank account addition or sensitive account change.
- Withdrawal can be initiated from chat but requires OTP for validation always.

## 17. Public reseller API design

Public reseller API is factored in from the start through `api.cs.retospotless.co.uk`. It is not a separate service. It is the public API surface of core API.

API key method:

- Resellers get test and live API keys.
- Test keys use `cs_test_...` prefix and can be shown again in dashboard.
- Live keys use `cs_live_...` prefix and are shown once only.
- Environment is derived from API key record, never from client header or body.
- Test keys touch only test data, test wallet balances, Paystack test mode and mock or sandbox providers.
- Live keys touch only production data, live wallet balances and live providers.
- Keys are stored as hash plus prefix, with scopes, expiry, last-used timestamp, rate limits, IP allowlist option, revocation and audit logs.
- Reseller pricing comes from config at skeleton stage, with admin override later.
- Public API endpoints cover catalog by slug, wallet balance, purchase creation, transaction status by public reference, webhook registration and API key management through dashboard only.
- Reseller webhooks are signed, retried with backoff and stored in webhook inbox or outbox records.
## 18. AI interpretation and standard action format

AI does not interact directly with ChatSub data. It does not read the database, wallet, catalog, provider prices or transaction records. It only interprets natural language into a strict intent format. Python assistant validates that intent, asks core API for a quote or confirmation summary, shows the exact summary to the user, and only after user confirmation sends a standard confirmed action request to core API.

### Step 1: AI interpreted intent

AI output must match this shape. Extra fields are rejected.

```json
{
  "intent": "purchase_data",
  "service": "data",
  "network": "mtn",
  "recipientPhone": "08031234567",
  "planSizeGb": 1,
  "amountKobo": null,
  "validityDays": 30,
  "confidence": 0.92,
  "missingFields": [],
  "needsClarification": false
}
```

Allowed intents: `purchase_data`, `purchase_airtime`, `pay_electricity`, `pay_cable`, `check_balance`, `check_transaction`, `withdraw_cash`, `fund_wallet_info`, `support`, `unknown`.

Rules:

- AI returns intent only. No price, wallet balance, provider, plan slug, database ID or transaction result.
- Phone numbers, meter numbers and smartcard numbers are extracted as strings, then validated by Python and core.
- Amounts from AI are hints only. Core decides final price and fee.
- Low confidence or missing fields trigger clarification questions or buttons.
- Deterministic parsing and buttons run before AI where possible.

### Step 2: Assistant quote request to core

After Python validation, assistant sends a standard quote request to core. This does not debit wallet.

```http
POST /v1/assistant/quotes
Idempotency-Key: quote_...
X-ChatSub-Service: assistant
X-ChatSub-Timestamp: 2026-12-28T00:30:00Z
X-ChatSub-Nonce: nonce_...
X-ChatSub-Signature: sha256=...
```

```json
{
  "channel": "whatsapp",
  "linkedAccountRef": "chat_link_...",
  "intent": "purchase_data",
  "service": "data",
  "network": "mtn",
  "recipientPhone": "08031234567",
  "planSizeGb": 1,
  "validityDays": 30,
  "amountKobo": null
}
```

Core returns exact confirmation data:

```json
{
  "quoteId": "quote_...",
  "confirmationNonce": "confirm_...",
  "expiresAt": "2026-12-28T00:35:00Z",
  "summary": {
    "service": "data",
    "network": "mtn",
    "planSlug": "mtn-1gb-sme-30days",
    "planName": "MTN 1GB SME",
    "validityDays": 30,
    "recipientPhone": "08031234567",
    "amountKobo": 60000,
    "feeKobo": 0,
    "totalKobo": 60000
  },
  "requiresOtp": false
}
```

### Step 3: User confirmation

Assistant shows the exact core summary and asks user to confirm or cancel. Confirmation expires quickly and nonce is one-time.

For cash withdrawal from chat, OTP validation is always required before execution.

### Step 4: Confirmed action request to core

Only after confirmation, assistant sends standard confirmed action request.

```http
POST /v1/assistant/actions
Idempotency-Key: action_...
X-ChatSub-Service: assistant
X-ChatSub-Timestamp: 2026-12-28T00:31:00Z
X-ChatSub-Nonce: nonce_...
X-ChatSub-Signature: sha256=...
```

```json
{
  "quoteId": "quote_...",
  "confirmationNonce": "confirm_...",
  "channel": "whatsapp",
  "linkedAccountRef": "chat_link_...",
  "confirmedAt": "2026-12-28T00:31:00Z",
  "otpCode": null
}
```

Core validates quote, nonce, expiry, linked account, balance, limits, fraud rules and OTP where required. Core then executes purchase or withdrawal and returns standard result.

```json
{
  "reference": "txn_...",
  "status": "successful",
  "message": "MTN 1GB SME sent to 08031234567.",
  "amountKobo": 60000,
  "balanceAfterKobo": 240000
}
```

Assistant renders core result only. It does not invent success or failure.
