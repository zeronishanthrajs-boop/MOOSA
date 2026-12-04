# MOOSA — Complete Backend, Database & Infrastructure Spec (v2)

*Companion to `MOOSA_Page_Content (Fun Mode).md`. This is the full engineering spec — every service, every collection field, every endpoint, every job, every security control. No mascot voice. Build against this directly.*

---

## 1. Tech Stack & Exact Versions

| Layer | Choice | Version baseline | Notes |
|---|---|---|---|
| Frontend | Next.js (App Router) | 14.x | SSR dashboard, Vercel-native |
| Backend API | Node.js + Express | Node 20 LTS, Express 4.x | Could migrate to Fastify later for perf; not needed at this scale |
| Language | TypeScript everywhere | 5.x | Non-negotiable for a security tool — schema drift bugs here are worse than usual |
| Primary DB | MongoDB Atlas | Mongo 7.x, Mongoose 8.x (ODM) | M10 tier minimum once agents are running (M0 free tier chokes on concurrent writes from the live feed) |
| Job Queue | Redis 7.x + BullMQ 5.x | — | Separate Redis instance from the session-cache Redis in production |
| Blob Storage | Cloudflare R2 (S3-compatible) | — | Cheaper egress than AWS S3 for a personal project |
| Secrets | Render env groups + optional HashiCorp Vault later | — | Start simple; don't over-engineer secrets infra before you have a reason to |
| Containerization | Docker 24.x + Dockerode (Node Docker SDK) | — | Worker process spins up/destroys containers programmatically |
| Realtime | Server-Sent Events (native, no library needed) | — | One-directional live feed; avoid Socket.IO overhead |
| Auth | JWT (access + refresh) via `jose` library | — | Short-lived access token (15 min), refresh token (7 days) rotated on use |
| Headless browser | Playwright | 1.4x | Used by Recon Crawler and Validation Sandbox replay |
| PDF/report rendering | Puppeteer | — | Server-side HTML→PDF |
| Encryption | Node `crypto` (AES-256-GCM) for field-level, envelope pattern | — | See §9 |
| Observability | Pino (structured logging) + Sentry (errors) + a simple `/metrics` endpoint (Prometheus format) | — | No need for a full APM suite at personal-project scale |
| CI/CD | GitHub Actions → Render (API/workers) + Vercel (frontend) | — | Matches your existing four-account verification pattern |

---

## 2. Repository & Folder Structure

```
moosa/
├── apps/
│   ├── web/                      # Next.js frontend
│   └── api/                      # Express API gateway
├── services/
│   ├── agent-worker/             # BullMQ consumer, Docker orchestration
│   ├── mcp-server/               # MCP tool exposure, separate process
│   └── scheduler/                # cron-style job producer for Night Watch
├── packages/
│   ├── db-models/                # shared Mongoose schemas (imported by api + worker + scheduler)
│   ├── model-providers/          # LLM adapter interfaces + implementations
│   ├── encryption/                # shared envelope-encryption helpers
│   └── shared-types/              # TypeScript types shared across all services
├── docker/
│   ├── agent-sandbox.Dockerfile  # image used per-agent-run container
│   └── validation-sandbox.Dockerfile
├── .github/workflows/
│   ├── ci.yml
│   ├── deploy-api.yml
│   └── deploy-web.yml
└── NOTE.md                       # institutional memory, per your working method
```

Monorepo via npm/pnpm workspaces or Turborepo — four deployable services sharing three internal packages, so a schema change in `db-models` propagates everywhere at compile time instead of silently drifting.

---

## 3. Environment Variables (per service)

```
# apps/api/.env
MONGODB_URI=
REDIS_URL=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
ENCRYPTION_MASTER_KEY=            # base64, 32 bytes, rotated via §9.3
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
SENTRY_DSN=
NODE_ENV=production|development

# services/agent-worker/.env
REDIS_URL=
MONGODB_URI=
DOCKER_HOST=                      # unix socket or remote Docker daemon
OPENAI_API_KEY=                   # only if user configures this provider
ANTHROPIC_API_KEY=
GOOGLE_API_KEY=
AGENT_SANDBOX_IMAGE=moosa/agent-sandbox:latest
AGENT_TIMEOUT_MS=180000           # 3-minute hard cap, per your working method

# services/mcp-server/.env
MONGODB_URI=
API_KEY_PEPPER=                   # extra secret mixed into API key hashing

# services/scheduler/.env
REDIS_URL=
MONGODB_URI=
```

Never commit `.env` files. Render env groups mirror these per service; Vercel env vars cover only the public-safe `NEXT_PUBLIC_API_URL`.

---

## 4. Full Service Architecture

```
                         ┌───────────────────────┐
                         │   Vercel (Next.js)    │
                         │   apps/web            │
                         └──────────┬────────────┘
                                    │ HTTPS (REST + SSE)
                                    ▼
┌───────────────────────────────────────────────────────────────┐
│                 Render: API Gateway (apps/api)                  │
│  - Auth (JWT issue/refresh)                                     │
│  - CRUD: targets, scope, credentials, findings, reports          │
│  - Scope Guard middleware (hard gate, see §9.1)                  │
│  - SSE endpoint for live agent feed                              │
│  - Enqueues jobs onto BullMQ, never runs agents itself            │
└───────┬──────────────────────────────────────────┬──────────────┘
        │                                           │
        ▼                                           ▼
┌───────────────────┐                   ┌────────────────────────┐
│  MongoDB Atlas     │                   │  Redis (BullMQ)         │
│  (all collections) │                   │  queues: recon,          │
└────────┬───────────┘                   │  agent-run, scheduled-   │
         │                               │  scan, report-gen        │
         │                               └───────────┬─────────────┘
         │                                           │
         │                 ┌─────────────────────────┴─────────────┐
         │                 ▼                                       ▼
         │     ┌─────────────────────────┐              ┌────────────────────┐
         │     │ Render: agent-worker      │              │ Render: scheduler   │
         │     │ - consumes agent-run jobs │              │ - cron ticks        │
         │     │ - spins Docker sandboxes  │              │ - enqueues          │
         │     │ - calls model-providers   │              │   scheduled-scan     │
         │     │ - writes findings/proof   │              │   jobs on schedule  │
         │     └──────────┬────────────────┘              └────────────────────┘
         │                │
         │                ▼
         │     ┌─────────────────────────┐
         │     │ Docker sandboxes (ephemeral)│
         │     │ - recon container          │
         │     │ - exploit container        │
         │     │ - validator container      │
         │     │   (network-ACL'd to scope) │
         │     └──────────┬──────────────────┘
         │                ▼
         │     ┌─────────────────────────┐
         └────▶│ Cloudflare R2 (blobs)     │
               │ - screenshots, logs, PoC  │
               └─────────────────────────┘

┌───────────────────────────────┐
│ Render: mcp-server (separate)  │
│ - exposes tool list to external│
│   LLM clients (Claude/Cursor)  │
│ - auth via api_keys collection │
│ - read path: Mongo directly    │
│ - write path (trigger_scan):   │
│   enqueues onto same BullMQ    │
└───────────────────────────────┘
```

---

## 5. Complete Database Schema

Every collection, every field, every index, every validation rule.

### 5.1 `users`
```ts
{
  _id: ObjectId,
  email: string,              // unique index
  passwordHash: string,       // argon2id
  displayName: string,
  createdAt: Date,
  lastLoginAt: Date,
  twoFactorSecret: string | null,   // encrypted
  role: "owner"                     // single-tenant now; enum ready for later
}
// index: { email: 1 } unique
```

### 5.2 `targets`
```ts
{
  _id: ObjectId,
  ownerId: ObjectId,           // ref users
  name: string,
  baseUrl: string,
  allowedDomains: string[],
  authFlowConfig: {
    type: "none" | "recorded_flow",
    steps: [{ action: "navigate"|"fill"|"click"|"waitFor", selector?: string, value?: string }]
  } | null,
  credentialSetIds: ObjectId[],
  status: "active" | "archived",
  createdAt: Date,
  updatedAt: Date
}
// index: { ownerId: 1, status: 1 }
// index: { allowedDomains: 1 } (used by Scope Guard network ACL lookups)
```

### 5.3 `scope_authorizations`
```ts
{
  _id: ObjectId,
  targetId: ObjectId,
  authorizedBy: string,
  statement: string,
  signedAt: Date | null,
  revokedAt: Date | null,
  status: "signed" | "revoked" | "pending",
  auditTrail: [{ action: "signed"|"revoked", actor: string, at: Date, ipAddress: string }]
}
// index: { targetId: 1, status: 1 }  — Scope Guard queries this on every scan-trigger request
```

### 5.4 `credentials`
```ts
{
  _id: ObjectId,
  targetId: ObjectId,
  type: "basic" | "token" | "sso" | "mfa" | "custom_flow",
  encryptedPayload: {
    ciphertext: Buffer,
    iv: Buffer,
    authTag: Buffer,
    dataKeyId: ObjectId        // ref to key_registry, envelope pattern
  },
  label: string,
  lastRotatedAt: Date,
  createdAt: Date
}
// index: { targetId: 1 }
```

### 5.5 `key_registry` (envelope encryption support — see §9.3)
```ts
{
  _id: ObjectId,
  encryptedDataKey: Buffer,    // data key wrapped by master key
  createdAt: Date,
  rotatedFrom: ObjectId | null,
  active: boolean
}
```

### 5.6 `recon_results`
```ts
{
  _id: ObjectId,
  targetId: ObjectId,
  scanRunId: ObjectId,
  endpoints: [{
    path: string,
    method: "GET"|"HEAD"|"OPTIONS",   // active recon never uses mutating verbs
    type: "page"|"api"|"graphql"|"websocket",
    firstSeenAt: Date,
    paramHints: string[]
  }],
  appModelGraph: {
    nodes: [{ id: string, label: string, kind: "page"|"role"|"dataEntity" }],
    edges: [{ from: string, to: string, relation: string }]
  },
  diffFromPrevious: { newPaths: string[], removedPaths: string[] },
  crawledAt: Date
}
// index: { targetId: 1, crawledAt: -1 }
```

### 5.7 `agent_runs`
```ts
{
  _id: ObjectId,
  targetId: ObjectId,
  triggeredBy: "manual" | "schedule" | "mcp" | "ci",
  agents: [{
    role: "recon" | "exploit" | "chain_builder" | "validator" | "instinct",
    containerId: string,
    status: "queued"|"running"|"completed"|"failed"|"timed_out",
    startedAt: Date,
    finishedAt: Date | null,
    error: string | null
  }],
  modelProvider: "openai"|"anthropic"|"google"|"local",
  reasoningEffort: "quick"|"deep",
  parallelCount: number,
  tokenCostUsd: number,
  status: "queued"|"running"|"completed"|"failed",
  liveFeedLog: [{ timestamp: Date, agent: string, message: string }],
  createdAt: Date
}
// index: { targetId: 1, createdAt: -1 }
// capped growth: liveFeedLog trimmed to last 500 entries, full log archived to R2 on completion
```

### 5.8 `findings`
```ts
{
  _id: ObjectId,
  targetId: ObjectId,
  agentRunId: ObjectId,
  title: string,
  description: string,
  affectedUrl: string,
  owaspTag: string,              // e.g. "A01:2021-Broken Access Control"
  severity: "critical"|"high"|"medium"|"low"|"info",   // enum-enforced at schema level
  status: "new"|"validated"|"fixed"|"regression_locked"|"false_positive",
  proofBundleId: ObjectId | null,
  cvssScore: number | null,
  chainedFrom: ObjectId[],        // refs to other findings, for Chain-Builder output
  createdAt: Date,
  updatedAt: Date
}
// index: { targetId: 1, status: 1, severity: 1 }
// index: { owaspTag: 1 }
```

### 5.9 `proof_bundles`
```ts
{
  _id: ObjectId,
  findingId: ObjectId,
  screenshotKeys: string[],       // R2 object keys, not URLs (signed URLs generated on read)
  requestResponseLogKey: string,
  executionTraceKey: string,
  pocScript: string,              // stored inline if small, else R2 key
  reproducedCount: number,
  verdict: "confirmed" | "false_positive",
  replayedAt: Date[]
}
// index: { findingId: 1 }
```

### 5.10 `false_positive_log`
Separate from `findings` deliberately — swept candidates never pollute the Bug Jar, but you still want the data to tune agent accuracy over time.
```ts
{
  _id: ObjectId, agentRunId: ObjectId, candidateTitle: string,
  reasonRejected: string, rejectedAt: Date
}
```

### 5.11 `scan_schedules`
```ts
{
  _id: ObjectId,
  targetId: ObjectId,
  frequency: "nightly"|"weekly"|"on_deploy",
  cronExpression: string,          // derived from frequency, stored explicitly for the scheduler
  alertChannels: [{
    type: "slack"|"jira"|"linear"|"email"|"webhook",
    config: Record<string, string>,  // webhook URL, Jira project key, etc — encrypted if sensitive
    enabled: boolean
  }],
  driftDetectionEnabled: boolean,
  lastRunAt: Date | null,
  nextRunAt: Date
}
// index: { nextRunAt: 1 } — scheduler polls on this
```

### 5.12 `drift_events`
```ts
{
  _id: ObjectId, targetId: ObjectId, type: "new_endpoint"|"auth_flow_changed"|"new_param",
  detail: string, detectedAt: Date, acknowledged: boolean
}
```

### 5.13 `reports`
```ts
{
  _id: ObjectId,
  targetId: ObjectId,
  mode: "executive"|"technical",
  frameworkTags: string[],
  findingSnapshot: ObjectId[],    // findings included at generation time, immutable snapshot
  pdfKey: string,                  // R2 key
  certificateSlug: string | null,  // public URL slug if certificate generated
  generatedAt: Date
}
// index: { targetId: 1, generatedAt: -1 }
// index: { certificateSlug: 1 } unique, sparse
```

### 5.14 `api_keys`
```ts
{
  _id: ObjectId,
  label: string,
  hashedKey: string,              // argon2id(key + pepper)
  scopes: ("read_findings"|"trigger_scan"|"manage_targets")[],
  createdAt: Date,
  lastUsedAt: Date | null,
  revokedAt: Date | null
}
// index: { hashedKey: 1 }
```

### 5.15 `audit_log`
Everything that touches scope, credentials, or scan-triggers gets logged here, independent of application logs — this is the record you'd want if anything ever needed to be reconstructed.
```ts
{
  _id: ObjectId, actor: string, action: string, targetId: ObjectId | null,
  metadata: Record<string, unknown>, ipAddress: string, at: Date
}
// TTL index optional (e.g. 1 year retention) — or none, since this is the accountability trail
```

---

## 6. Complete API Specification

Base path: `/api/v1`. All responses follow a consistent envelope:
```json
{ "data": {...}, "error": null }
{ "data": null, "error": { "code": "SCOPE_NOT_SIGNED", "message": "..." } }
```

### Auth
```
POST   /auth/login              { email, password } → { accessToken, refreshToken }
POST   /auth/refresh            { refreshToken } → { accessToken }
POST   /auth/logout             invalidates refresh token
```

### Targets (Mission Setup)
```
POST   /targets                 { name, baseUrl, allowedDomains }
GET    /targets                 list, paginated
GET    /targets/:id
PATCH  /targets/:id
DELETE /targets/:id             soft-delete → status: archived
POST   /targets/:id/auth-flow   record login flow steps
```

### Scope Guard (Permission Slip)
```
POST   /targets/:id/authorization            { authorizedBy, statement } → status: signed
POST   /targets/:id/authorization/revoke     → status: revoked, logged to audit_log
GET    /targets/:id/authorization
```
**Every one of the following endpoints returns `403 SCOPE_NOT_SIGNED` if `scope_authorizations.status !== "signed"` for the target — enforced via shared middleware, not per-route checks, so a missed route can't silently skip the gate.**

### Credentials (Secret Vault)
```
POST   /targets/:id/credentials       { type, payload } → encrypts before storage
GET    /targets/:id/credentials       returns metadata only, never decrypted payload
DELETE /credentials/:credId
```

### Recon (Treasure Map)
```
POST   /targets/:id/recon/run         enqueues recon job
GET    /targets/:id/recon/latest
GET    /targets/:id/recon/history
```

### Agent Runs (Robot Squad)
```
POST   /targets/:id/scan              { modelProvider, reasoningEffort, parallelCount } → enqueues agent-run job, checks Scope Guard
GET    /agent-runs/:id
GET    /agent-runs/:id/feed           SSE stream
POST   /agent-runs/:id/cancel
```

### Findings (Bug Jar)
```
GET    /findings?target=&status=&severity=&owasp=
GET    /findings/:id
PATCH  /findings/:id/status           move across kanban columns
GET    /findings/:id/proof            signed R2 URLs for proof bundle assets
```

### Manual Workbench
```
GET    /workbench/:targetId/history           proxy request/response log
POST   /workbench/:targetId/replay            repeater — replays one captured request
POST   /workbench/:targetId/fuzz              fuzzer job, in-scope only
POST   /workbench/workflows                   save a node-based automation workflow
POST   /workbench/workflows/:id/run
GET    /workbench/plugins
POST   /workbench/plugins/:id/install
```

### Reports
```
POST   /targets/:id/reports           { mode, frameworkTags } → enqueues report-gen job
GET    /reports/:id
GET    /reports/:id/download          signed PDF URL
POST   /reports/:id/certificate       generates public certificate page
GET    /public/certificate/:slug      unauthenticated
```

### Night Watch
```
POST   /targets/:id/schedule          { frequency, alertChannels }
GET    /targets/:id/schedule
PATCH  /schedules/:id
GET    /targets/:id/drift-events
POST   /drift-events/:id/acknowledge
```

### API / MCP Keys
```
POST   /api-keys                      { label, scopes } → returns raw key once, never again
GET    /api-keys
DELETE /api-keys/:id                  revoke
```

**Error code reference (partial):**
```
SCOPE_NOT_SIGNED        403
SCOPE_OUT_OF_DOMAIN     400   — requested action targets a domain outside allowedDomains
CREDENTIAL_DECRYPT_FAIL 500   — alarm-worthy, should page you, not just log
RATE_LIMITED            429
AGENT_RUN_TIMEOUT       408
```

---

## 7. Job Queue — Full Definitions

### Queue: `recon`
```ts
{ targetId: ObjectId, triggeredBy: string }
// concurrency: 3 (crawling is I/O bound, safe to parallelize across targets)
// retry: 2 attempts, exponential backoff
```

### Queue: `agent-run`
```ts
{ targetId: ObjectId, agentRunId: ObjectId, modelProvider: string, reasoningEffort: string, parallelCount: number }
// uses BullMQ "flow" — parent job spawns N child jobs (one per agent role instance)
// concurrency: 1 parent at a time per target (don't run two scans on the same target simultaneously — findings would collide)
// child job timeout: AGENT_TIMEOUT_MS (180000ms default)
// retry: 0 — a timed-out agent fails that sub-job; the run completes with partial results rather than retrying expensive LLM calls blindly
```

### Queue: `scheduled-scan`
```ts
{ scheduleId: ObjectId }
// produced by services/scheduler polling scan_schedules where nextRunAt <= now
// consumer: re-enqueues onto agent-run, then updates lastRunAt/nextRunAt
```

### Queue: `report-generation`
```ts
{ targetId: ObjectId, mode: string, frameworkTags: string[] }
// concurrency: 2 (Puppeteer rendering is memory-heavy, cap concurrent renders)
```

### Queue: `drift-check`
```ts
{ targetId: ObjectId }
// runs after every recon job completes; diffs new recon_results against previous, writes drift_events, fires alertChannels
```

---

## 8. Agent Orchestration — Detailed Flow

1. **Dispatch:** API enqueues `agent-run` parent job. Worker picks it up, creates `agent_runs` document with `status: queued`.
2. **Sandbox provisioning:** for each agent role in the run, Dockerode starts a container from `moosa/agent-sandbox:latest`, mounted with:
   - Read-only scope config (`allowedDomains`, credential references — *not* decrypted payloads; the container requests decryption via an internal API call scoped to that run only, so plaintext credentials never sit in a container's filesystem)
   - A network namespace restricted via iptables/Docker network policy to `allowedDomains` only
3. **Execution loop (per agent):**
   - Recon Bot: crawls, writes to `recon_results`
   - Exploit Bot: generates candidate findings against the app-model graph, writes unvalidated candidates to a temp collection (`candidate_findings`, not shown above — ephemeral, cleared after validation)
   - Chain-Builder Bot: reads candidate findings + app-model graph, looks for linkable sequences, annotates `chainedFrom`
   - Validator Bot: triggers the Validation Sandbox (§9.2) for every candidate before it's allowed to become a real `findings` document
   - Instinct Bot: runs unstructured exploration in parallel, same validation gate applies
4. **Live feed:** every agent action appends to `agent_runs.liveFeedLog` and simultaneously publishes to a Redis pub/sub channel (`feed:{agentRunId}`) that the SSE endpoint subscribes to — this is how the dashboard ticker gets near-real-time updates without polling MongoDB.
5. **Teardown:** containers are destroyed immediately after their role completes — nothing persists in a container between runs, by design.
6. **Completion:** parent job resolves once all child jobs finish (or time out); `agent_runs.status` set to `completed`; `tokenCostUsd` summed from each model-provider call's reported usage.

---

## 9. Security — Full Detail

### 9.1 Scope Guard Enforcement
Implemented as Express middleware attached to every mutating route under `/targets/:id/*`:
```ts
async function requireSignedScope(req, res, next) {
  const auth = await ScopeAuthorization.findOne({ targetId: req.params.id, status: "signed" });
  if (!auth) return res.status(403).json({ error: { code: "SCOPE_NOT_SIGNED" } });
  next();
}
```
This middleware is applied at the router-mount level (`router.use(requireSignedScope)`), not per-endpoint — eliminating the class of bug where a new route forgets to add the check.

### 9.2 Validation Sandbox Network Policy
The sandbox container's Docker network is created per-run with an egress allowlist built directly from `targets.allowedDomains` — not a copy, a live reference resolved at container-start time, so a scope change takes effect on the next run without redeploying anything.

### 9.3 Envelope Encryption (credentials, auth statements)
1. Master key lives in Render's secret manager (or KMS later), never in the database.
2. Each `credentials` document references a `key_registry` entry holding a data key wrapped by the master key.
3. To decrypt: unwrap data key with master key → decrypt payload with data key.
4. Rotation: generate new data key, re-wrap, re-encrypt affected documents, mark old `key_registry` entry `active: false` — rotation never requires touching the master key itself.

### 9.4 Auth & Session
- JWT access token: 15-minute expiry, contains `userId`, `role`.
- Refresh token: 7-day expiry, stored hashed in Redis, rotated on every use (old one invalidated immediately — prevents replay).
- Single-tenant now, but `role` field exists from day one so multi-user never requires a schema migration, just an authorization-layer change.

### 9.5 Rate Limiting
- Express rate-limit middleware, Redis-backed: 100 req/min per API key on read endpoints, 5 req/min on `trigger_scan` (agent runs are expensive — don't let a bug or bad actor spam them).

### 9.6 Audit Logging
Every call to `/authorization`, `/authorization/revoke`, `/credentials`, and `/scan` writes an `audit_log` entry synchronously (not fire-and-forget) — if the audit write fails, the action itself fails. This is the one place where "logging shouldn't block the request" is the wrong instinct.

---

## 10. Reporting Pipeline — Detail

1. Job picks `findingSnapshot` (immutable list of finding IDs at generation time — so a report never silently changes after being generated even if findings are later edited).
2. Puppeteer renders an HTML template (two variants: executive/technical) populated via a templating engine (Handlebars or React Server Components rendered to static HTML).
3. PDF uploaded to R2, `reports.pdfKey` stored.
4. If certificate requested: generate a random unguessable slug (`crypto.randomBytes(16).toString('hex')`), create a minimal public-safe JSON snapshot (pass/fail, date, framework tags only — no finding titles/URLs), served at `/public/certificate/:slug` with zero auth and aggressive caching.

---

## 11. MCP Server — Full Tool Schemas

```json
{
  "tools": [
    {
      "name": "list_targets",
      "inputSchema": { "type": "object", "properties": {} },
      "requiredScope": "read_findings"
    },
    {
      "name": "get_scan_status",
      "inputSchema": { "type": "object", "properties": { "targetId": { "type": "string" } }, "required": ["targetId"] },
      "requiredScope": "read_findings"
    },
    {
      "name": "trigger_scan",
      "inputSchema": { "type": "object", "properties": { "targetId": { "type": "string" } }, "required": ["targetId"] },
      "requiredScope": "trigger_scan",
      "note": "Still passes through requireSignedScope — MCP callers get zero special treatment"
    },
    {
      "name": "get_findings",
      "inputSchema": { "type": "object", "properties": { "targetId": { "type": "string" }, "severity": { "type": "string" } }, "required": ["targetId"] },
      "requiredScope": "read_findings"
    },
    {
      "name": "get_proof_bundle",
      "inputSchema": { "type": "object", "properties": { "findingId": { "type": "string" } }, "required": ["findingId"] },
      "requiredScope": "read_findings"
    }
  ]
}
```
Each call authenticates via `Authorization: Bearer <api_key>`, resolved against `api_keys.hashedKey`, scope-checked before dispatch.

---

## 12. Observability

- **Structured logs (Pino):** every request logs `{ requestId, userId, route, latencyMs, statusCode }`; agent-worker logs `{ agentRunId, agentRole, event }`.
- **Error tracking (Sentry):** wired into both API and agent-worker; credential-decryption failures and Scope Guard bypass attempts are tagged `severity: critical` for immediate visibility.
- **Metrics endpoint:** `/metrics` (Prometheus format) exposing queue depth, agent-run duration histogram, token cost counter — useful even solo, since token cost is the one resource you'll actually want to watch.
- **Health checks:** `/healthz` on every service, checked by Render's health-check config.

---

## 13. CI/CD Pipeline

```yaml
# .github/workflows/ci.yml
on: [push, pull_request]
jobs:
  test:
    steps:
      - lint (eslint + tsc --noEmit)
      - unit tests (Vitest) — db-models, encryption package, model-providers adapters
      - integration tests against a Dockerized Mongo + Redis (testcontainers)
  deploy-api:
    needs: test
    if: github.ref == 'refs/heads/main'
    steps: [render deploy hook trigger]
  deploy-web:
    needs: test
    if: github.ref == 'refs/heads/main'
    steps: [vercel deploy via git integration, no extra step needed]
```
On-deploy scan trigger (Night Watch's `on_deploy` frequency) hooks into this via a post-deploy webhook calling `POST /targets/:id/scan` for any target flagged for deploy-triggered scanning.

---

## 14. Testing Strategy

| Layer | Approach |
|---|---|
| `db-models` | Unit tests per schema — validation rules, index behavior |
| `encryption` | Unit tests covering envelope encrypt/decrypt round-trip, key rotation |
| Scope Guard middleware | Integration test: unsigned scope → every mutating route returns 403, no exceptions |
| Agent orchestration | Mock model-provider adapter, assert sandbox lifecycle (create → run → destroy) regardless of LLM output |
| Validation sandbox | Test harness with a known-reproducible and a known-non-reproducible candidate, assert correct routing to `findings` vs `false_positive_log` |
| MCP server | Scope-based auth tests — a `read_findings`-only key must be rejected on `trigger_scan` |

---

## 15. Deployment Topology (Render + Vercel + Atlas)

```
Render services:
  - moosa-api          (apps/api)              — always-on web service
  - moosa-agent-worker (services/agent-worker)  — background worker, Docker-enabled instance type
  - moosa-mcp-server   (services/mcp-server)    — always-on web service
  - moosa-scheduler    (services/scheduler)     — cron-style background worker
  - moosa-redis        (Render Key Value)       — or external Redis if cheaper

Vercel:
  - moosa-web          (apps/web)               — git-integrated auto-deploy

MongoDB Atlas:
  - M10+ cluster, single region matching Render's region for latency
  - separate database or at minimum separate collection-level access for `credentials` + `key_registry` if you want tighter IAM later

Cloudflare R2:
  - single bucket, prefixed by type: proofs/, reports/, logs/
```

---

## 16. Build Order (Phased, Detailed)

**Phase 1 — Foundation (nothing works without this):**
`users` → `targets` → `scope_authorizations` → Scope Guard middleware → audit logging. Ship this alone and verify the 403 gate is literally impossible to bypass before writing anything else.

**Phase 2 — Recon:**
Recon Crawler (Playwright-based) → `recon_results` → Treasure Map API/UI. No agents yet — this alone is a usable tool.

**Phase 3 — Manual Workbench:**
Proxy capture → history → repeater/fuzzer. Independent of agent cost, gives you daily-usable value fast.

**Phase 4 — Agent Core:**
Model Abstraction Layer → single-agent (Exploit Bot only) runs → Validation Sandbox → `findings`/`proof_bundles`. Add Chain-Builder and Instinct bots after the core loop is proven reliable, not before.

**Phase 5 — Reporting & Night Watch:**
Report generation → certificates → scheduling → drift detection → alert routing.

**Phase 6 — MCP Exposure:**
Only once the core platform is stable — this is the layer that lets your [[agentic-redteam-toolkit]] eventually target MOOSA itself.
