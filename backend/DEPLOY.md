# Deploying the Singularity backend (Apex) — exact steps

Status: **code ready, not live.** The Worker proxy (`worker.js`) and this
site's client (`js/apex-2.0.js`) are written and tested. Nothing hosted runs
until the steps below are done. No key is baked anywhere: the Groq key lives
only as an encrypted Worker secret.

## The verdict, plainly

- **The chat backend costs $0.** It runs on **Cloudflare Workers Free**:
  100,000 requests/day, 10 ms CPU per request — and waiting on the Groq
  API does **not** count toward CPU time (Cloudflare Workers limits docs,
  read 2026-11-30: https://developers.cloudflare.com/workers/platform/limits/).
  The proxy makes exactly 1 fetch per chat request (limit: 50), parses a
  few KB of JSON (far under 10 ms CPU), and uses no KV, no D1, no Durable
  Objects. The only hard cap is 100,000 requests/day for the whole account.
- **The binding limit is Groq's own free key**, not Cloudflare:
  `openai/gpt-oss-120b` (the Worker's default model) allows 30 requests/min,
  **1,000 requests/day**, 8,000 tokens/min, 200,000 tokens/day, free, no
  credit card (Groq rate-limits docs, as reported November 2026:
  https://console.groq.com/docs/rate-limits). Past that the API answers 429
  until the window resets; nothing is billed. If the site ever outgrows it,
  Groq's Developer plan is pay-per-token ($0.15 / $0.60 per 1M tokens for
  gpt-oss-120b) — that is a Groq decision, not a Cloudflare one.
- **The $5/month Workers Paid plan is NOT needed for this chat backend.**
  It is needed for the **SQL mirror (D1)**: D1 Free caps at 5 GB storage
  total, 500 MB per database, 5M rows read/day, 100K rows written/day, 10
  databases (Cloudflare D1 pricing, read 2026-11-30:
  https://developers.cloudflare.com/d1/platform/pricing/). The 12.4M-record
  mirror exceeds the storage and per-database caps, so the mirror needs Paid
  ($5/mo: 25B rows read/month, 50M rows written/month, 5 GB included then
  $0.75/GB-month, 10 GB max database). Chat first, mirror later — the two
  are separate decisions.

## Remaining steps, in order

1. **He signs in to Cloudflare himself, in his own account.**
   https://dash.cloudflare.com/sign-up (free account, his email). Nobody
   else signs in for him; no password or card is shared in chat. No card
   is needed at all for the free tier.
2. **Create the Worker.** Workers & Pages → Create → Create Worker → name
   it e.g. `singularity-apex` → replace the worker code with the whole
   contents of `backend/worker.js` in this repo → Deploy. Copy the Worker
   URL: `https://singularity-apex.<his-name>.workers.dev`.
3. **Get a free Groq key himself.** https://console.groq.com → sign up
   (free, no card) → API Keys → Create key. This is the ONLY key in the
   whole setup, and it never goes in chat, in a file, or in page source.
4. **Set the two encrypted secrets on the Worker.** In the Worker dashboard:
   Settings → Variables → Add variable, tick **Encrypt** on each:
   - `GROQ_KEY` = the Groq key from step 3
   - `SITE_TOKEN` = any random string he invents (e.g. 20 random letters)
   Then Deploy again so the secrets take effect.
5. **Paste the Worker URL into this site.** Open the Singularity site →
   Master Control Center → **Hosted backend — Apex** → paste the Worker URL
   from step 2 and the same SITE_TOKEN from step 4 → Save → **Test
   connection**. The test does a plain GET: the Worker answers
   `{"error":"Signature Apex proxy — POST /chat"}` when it is deployed and
   answering. No Groq call is spent on the test.
6. **Verify live chat answers through Apex.** Ask the chat an open question
   ("What do you think about space travel?"). The answer carries the line
   "Answered by the hosted Apex brain (Groq gpt-oss-120b via Cloudflare)".
   If the backend is unreachable or errors, the chat falls back to the local
   engines (JAHtalk) and says so — it never dies and never fakes an answer.

## How the flip works (already wired)

- `js/apex-2.0.js` (this repo) is the client. It reads the Worker URL from
  this browser's localStorage (`sig_apex_backend` / `sig_apex_site_token`).
- When no URL is set, `useBackend()` is false and the chat runs entirely
  in the browser, exactly as before — nothing changes for users.
- When a URL is set, open-ended chat questions try Apex **first** (up to 8
  tool rounds: dictionary, calculator, Wikipedia, network routing); any
  failure falls back to the local JAHtalk voice, and the answer says which
  path answered it. Deterministic work (calculation, lookup, conversion,
  generation) never leaves the browser — it is exact here, and stays here.
- The Worker rate-limits per IP (20 requests/minute) so one abuser cannot
  burn the Groq allowance. Rate note: the counter is per Worker isolate, so
  it is abuse damping, not a global hard limit — several isolates can each
  allow 20/minute. For a hard global limit add a Cloudflare Rate Limiting
  rule in front of `/chat`. 429 responses carry `Retry-After` and
  `X-RateLimit-Limit/Remaining/Reset` headers.
- CORS is exact-origin only: the request `Origin` and each
  `ALLOWED_ORIGINS` entry are normalized (scheme + host + non-default port)
  and must match exactly; prefix lookalikes get no
  `Access-Control-Allow-Origin` header, and their preflight is refused.
  Defaults to this site's origin only.
- `POST /chat` input is validated before anything is forwarded: JSON
  content type, 128 KiB body limit (413 past it), at most 64 messages,
  8,000 chars per message / 64,000 total, roles system/user/assistant/tool
  only, bounded model/tool/tool-call shapes, unknown top-level fields
  rejected. Tests: `node tests/test-generators-and-worker.mjs`.

## If it stops working

- "Backend refused the request" → the SITE_TOKEN in the Control Center does
  not match the Worker's SITE_TOKEN secret. Re-paste it.
- "The backend has no key configured yet" → GROQ_KEY is missing in the
  Worker settings. Add it (encrypted) and redeploy.
- "Groq rate limit hit" → the free Groq key hit 1,000 requests/day. Wait
  for the reset, or move to Groq Developer (pay-per-token).
- Cloudflare Error 1027 → the account passed 100,000 Worker requests in a
  day. It resets at midnight UTC; Workers Paid ($5/mo, 10M requests/month)
  removes the cap.

## Upgrade channel (GET /version)

Every AI carries its own version, in both forms — its own Cloudflare
version (the Worker) and its own Signature Cloudflare version (his
Signature Cloud). The Worker reports the latest of both at
`GET /version` (public metadata, no site token, no rate limit):

```json
{ "service": "Signature Apex", "versions": { "apex": { "cloudflare": "2.0", "signature": "2.0", "model": "openai/gpt-oss-120b" }, "...": "..." } }
```

The site client (`js/apex-2.0.js`, `AI_VERSIONS`) compares those
against the versions shipped on the site and reports per-AI upgrades
(Control Center → AI upgrades; chat: "are my AIs up to date"). Applying
an upgrade records it: the brain's model switches at once (the next
question uses the new model); vendored code and data ship with the next
site deploy. With no backend configured the status is "upgrade ready
when the cloud connects" — never faked. To ship a newer version, bump
it in `backend/worker.js` (`CLOUD_VERSIONS`) and in `js/apex-2.0.js`
(`AI_VERSIONS`), redeploy both, and the sites will report the upgrade.


## Apex 2.1 backend endpoints (code ready, deploy is owner's)

- `GET /health` — configured booleans only, never secret values; endpoints and limits.
- `GET /capabilities` — does now / client-side / queued owner deploy / design-claim-only.
- `GET /models` — default and configured fallback models.
- `GET /version` — per-AI upgrade channel.
- `POST /plan` — deterministic need reversal: outcome, constraints, requirements, acceptance tests, 12-stage pipeline, SHA-256 provenance, boundary screen. Site token + rate limit.
- `POST /jobs` — same plan as a job. Persists only if KV (`KV`), Queue (`JOBS`), or D1 (`DB` + `backend/schema.sql`) is bound; otherwise honest `503 storage_not_configured` with the plan, never fake-saved.
- `GET /jobs/:id` — reads a KV-persisted job. Queue consumer marks `plan_ready`.
- `POST /chat` — Groq proxy, exact-origin CORS, constant-time site-token compare, 128 KiB cap, strict validation, 25s upstream timeout, optional `MODEL_FALLBACKS` comma list tried on 429/5xx/timeout, sanitized upstream errors, request-id/security headers.

Optional bindings are in `backend/wrangler.toml.example`. D1 schema is `backend/schema.sql`. R2 (`ARTIFACTS`) and Workers AI (`AI`) are detected in `/health` but not required; artifact upload and Workers-AI inference stay queued until owner binds them and chooses models/retention. Accounts, per-user cloud memory, global rate limiting, and autonomous deployment are not faked — they need owner deploy plus auth/retention decisions.
