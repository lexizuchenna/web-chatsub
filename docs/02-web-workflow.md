# ChatSub Web Workflow

Repo: `web-chatsub`  
Local folder: `~/CODES/chatsub/web`  
Goal: build independent components first, then customer pages, then admin pages, then connect to core.

## Stage 1: Environment setup

Batch 1.1: Repo skeleton

- Initialise Next.js with Node v24+ and pnpm.
- Standard Next.js plus Tailwind setup without `src`. Folder structure inside web repo root: `app`, `components`, `constants`, `constants/config`, `lib`, `hooks`, `public`, `tests`, `docs`, `infra`, `scripts`, `.github`.
- Add `.env.example`, `.gitignore`, README, pre-commit hooks and GitHub Actions CI.
- Configure Vercel staging and production projects or environments.

Exit check: local dev runs, lint, typecheck, tests and build pass.

Batch 1.2: Config and constants

- Public config in `constants/config`.
- Constants: services, networks, transaction states, error code messages, routes, legal links and support links.
- Domain and API base URL from env.
- Feature flags for WhatsApp, reseller API, withdrawal, electricity and cable.

Exit check: changing domain env updates links without code edits.

## Stage 2: Independent components

Batch 2.1: Design foundation

- Design tokens: colour, spacing, radius, typography, shadows and breakpoints.
- Mobile-first layout primitives: container, stack, grid, section and page shell.
- Theme handling and accessible focus states.

Exit check: sample page renders well on mobile and desktop.

Batch 2.2: UI components

- Button, icon button, input, select, textarea, checkbox, radio, switch.
- Card, badge, alert, toast, modal, drawer, tabs, accordion.
- Table, pagination, search input, filter bar, empty state, loading skeleton.
- Form field wrapper with label, hint and error text.

Exit check: components have accessible labels, keyboard states and loading or disabled states.

Batch 2.3: Formatting and display helpers

- Money formatting from kobo to naira.
- Date and time formatting in Africa/Lagos.
- Phone number display and masking.
- Transaction status badge mapping.
- Plan label formatting: network, size, validity, category and price.

Exit check: unit tests pass for money, date, phone and status helpers.

Batch 2.4: API client and error handling

- Core API client with base URL, `/v1`, credentials and request ID handling.
- Generated or hand-maintained types from core OpenAPI.
- RFC 9457 error parser and user-safe error messages.
- Retry rules only for safe read requests.
- Auth refresh handling without storing tokens in localStorage.

Exit check: mock core errors render correctly, expired session redirects safely.

Batch 2.5: Auth guards and layout shells

- Public layout, customer dashboard layout and admin layout.
- Route guards for customer, reseller, admin and super-admin areas.
- Navigation components for mobile and desktop.
- Support chat widget shell, disabled until configured.

Exit check: restricted routes redirect correctly in staging.

## Stage 3: Customer pages

Batch 3.1: Public pages

- Home, pricing or catalog preview, how it works, FAQ, legal pages and support page.
- SEO metadata and social preview basics.
- Clear SME and Corporate Gifting explanations.

Exit check: public pages load fast on mobile and legal links work.

Batch 3.2: Auth pages

- Signup and login with email OTP, email password and phone OTP.
- OTP entry, resend cooldown and error states.
- Password reset and account recovery.
- PIN setup after login where required.

Exit check: staging user can register, login, refresh session and logout.

Batch 3.3: Dashboard and wallet

- Dashboard balance, funding account, quick actions and recent transactions.
- Wallet funding page with DVA details and Checkout option.
- Transaction history, filters and detail by public reference.
- Receipt view and support entry from transaction.

Exit check: Paystack test funding reflects in dashboard after webhook.

Batch 3.4: Buy flows

- Data buy flow by plan slug.
- Airtime buy flow.
- Electricity and cable flows when core endpoints are ready.
- Confirmation screen with exact service, recipient, validity, fee and total.
- Pending, successful, failed and refunded result states.

Exit check: mock purchase completes end to end on mobile.

Batch 3.5: Withdrawal pages

- Withdrawal form with minimum ₦1,000 message.
- Bank selection, account number, account name resolution and fee preview from core.
- Confirmation, history and status detail.
- Admin review state shown in plain language.

Exit check: fixed fee preview shows ₦100 at start, percent mode preview works when config changes in staging.

Batch 3.6: Profile, chat linking and reseller pages

- Profile and security settings.
- Linked Telegram and WhatsApp account screens.
- Reseller dashboard, pricing tier and API transaction history.
- API key management: test keys shown again, live key shown once, scopes, expiry, IP allowlist and revoke.
- Webhook endpoint management and delivery logs.

Exit check: live API key is not shown again after creation, test key can be viewed again.

## Stage 4: Admin pages

Batch 4.1: Admin dashboard

- Sales, margin, success rate, pending transactions, low provider balances, failed webhooks and AI cost summary.
- Health cards for core, DB, assistant and providers.

Batch 4.2: Catalog and provider admin

- Plans, prices, bulk edit, vendor CSV import preview and margin warnings.
- Providers, offers, routing rules, balances, toggles and pin main provider.
- Provider performance and recent failures.

Batch 4.3: Operations admin

- Users, resellers, transactions, refunds, withdrawals, support cases, webhook events, audit logs, alerts and settings.
- Assistant quote and action logs.
- Log archive links and backup status.

Exit check: restricted admin UI matches core RBAC, sensitive actions require step-up OTP.

## Stage 5: Connect to core

- Lock core OpenAPI version used by web.
- Connect staging web to staging core.
- Run end-to-end tests: auth, funding, catalog, purchase, withdrawal preview, reseller keys and admin price edit.
- Mobile QA on small screens.
- Production deploy through `main` PR and Vercel.

Exit check: core and web controlled beta ready before assistant completion.

## Repo boundary

This repo is pushed individually. Its `docs`, `infra`, `scripts` and `.github` folders live inside this repo folder. Do not depend on parent-level `~/CODES/chatsub/docs`, `~/CODES/chatsub/infra` or `~/CODES/chatsub/scripts`.
