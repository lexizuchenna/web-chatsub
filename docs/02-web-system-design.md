# ChatSub Web System Design

Repo: `web-chatsub`  
Local folder: `~/CODES/chatsub/web`  
Runtime: Node v24+, pnpm, Next.js  
Host: Vercel

## 1. Purpose

Web is the customer website, customer dashboard and admin interface. It presents ChatSub clearly on mobile first, lets customers fund wallets and buy services, and gives admins control over plans, prices, providers, users, transactions and support.

Web never talks directly to Postgres, Paystack secret APIs, VTU providers or OpenAI. It calls core API only.

## 2. Responsibilities

- Public marketing and help pages.
- Customer registration, login and account recovery flows.
- Customer dashboard under `/user/*`.
- Wallet funding instructions, Dedicated Virtual Account display and cash withdrawal flow.
- Data, airtime, electricity and cable purchase flows.
- Transaction history and receipts.
- Chat account linking screens for Telegram and WhatsApp.
- Reseller dashboard and API key management.
- Admin interface at `admin.cs.retospotless.co.uk`.
- Legal pages, support entry points and website chat widget.

## 3. User surfaces

Customer:

- Home and plan catalog.
- Login and signup with email OTP, email password or phone OTP.
- Dashboard with wallet balance, funding account, withdrawal entry, recent transactions and quick buy.
- Buy flow with exact confirmation: service, network, recipient, plan, validity and price.
- Transaction detail by public reference.
- Profile, security, PIN setup, linked chat accounts and API keys where eligible.
- Support and refund request entry.

Admin:

- Dashboard cards: sales, margin, success rate, pending transactions, low provider balances, failed webhooks and AI cost summary from core.
- Users and resellers.
- Plans and prices with bulk edit and margin warnings.
- Providers, offers, routing rules, balances and health.
- Transactions, refunds, withdrawals and support cases.
- Webhook events, audit logs, alerts and system settings.
- Legal and content management where needed.

Admin UI hides or disables restricted actions, and core enforces RBAC again in backend.

## 4. API integration

- Core API base URL from env.
- API version `/v1`.
- Generated TypeScript client types from core OpenAPI where practical.
- Public records fetched by slug or public reference.
- Money displayed from integer kobo values returned by core. Web formats naira for display and never calculates wallet truth.
- Dates displayed in Africa/Lagos.
- Errors rendered from RFC 9457 shape with stable `code` handling.

## 5. Auth and security

- Access token short-lived, refresh flow through secure HTTP-only cookie handled with core.
- No access or refresh token in localStorage.
- CSRF protection for cookie-authenticated mutations.
- Transaction PIN entry only on web over HTTPS.
- BVN collection only on secure web flow if Paystack DVA validation requires it, with consent and privacy notice.
- Support chat widget must not collect PIN, OTP, BVN or card details.
- Security headers, strict CORS through core, content security policy and safe external links.

## 6. Design requirements

- Mobile-first customer experience.
- Fast catalog and price pages, cached where safe.
- Clear plan labels: network, size, validity, category such as SME or Corporate Gifting, price and balance-check code.
- Confirmation screens must be exact and readable before purchase.
- Failed, pending and refunded states use plain language.
- Admin tables are paginated, searchable and filterable without loading huge datasets into browser.

## 7. Config and secrets

Config location: `constants/config`.

Config covers public feature flags, support links, legal page versions, catalog display defaults and health cache settings where relevant. Secrets stay in Vercel env settings or SOPS-managed env files. Public env values must be safe to expose.

Domain values come from env or config so migration from `cs.retospotless.co.uk` to final domain is clean.

## 8. Deployment

- Vercel deploys from GitHub.
- `staging` branch deploys staging web. Direct push allowed while Uche is solo.
- `main` branch deploys production web only after passed PR.
- CI: lint, typecheck, tests, build, secret scan and dependency audit.
- Preview deployments for pull requests where useful.
- Production deploy smoke checks home page, login page, catalog page and core health reachability.

## 9. Observability

- Simple structured client and server logs through Vercel where available.
- No Sentry now.
- User-facing error pages show request ID when core returns one.
- Admin dashboard surfaces core health, provider health and failed webhook counts.

## 10. Testing

- Unit tests for formatting, slug handling, error rendering and form validation.
- Component tests for buy confirmation, wallet funding, transaction states and admin price edit.
- Contract tests against core OpenAPI types.
- Smoke tests for home, login, catalog and dashboard shell.
- Manual mobile checks before production release.

## 11. Cash withdrawal and reseller API screens

Cash withdrawal screens:

- Withdrawal form with amount, destination bank, account number and account name resolution from core.
- Fee preview from core showing gross amount, fee mode result, fee and net amount.
- Minimum withdrawal message: ₦1,000.
- Confirmation screen before submission.
- Withdrawal history and status detail by public reference.
- Admin review queue for flagged or high-value withdrawals.

Reseller API screens:

- Reseller dashboard with pricing tier, wallet balance and recent API transactions.
- API key list showing test keys again where allowed and live key prefix only after creation.
- Create live key flow with one-time reveal warning.
- Scope selection, expiry, IP allowlist and revoke controls.
- Webhook endpoint management and delivery log view.
- API documentation link and test mode guidance.

## 12. Chat and AI visibility in web

Web does not call AI directly. Admin can view assistant quote and action logs from core, including channel, intent, quote summary, confirmation status, OTP requirement, resulting transaction reference and AI validation result.

Customer web screens show linked Telegram and WhatsApp accounts, recent chat-initiated transactions and withdrawal status. Cash withdrawal initiated from chat always requires OTP validation before core execution.
