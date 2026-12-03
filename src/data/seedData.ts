import {
  AgentMember,
  AlertChannel,
  ApiKeyEntry,
  AutomationNode,
  CredentialSet,
  EndpointNode,
  FeedEntry,
  Finding,
  PluginItem,
  ProxyRequest,
  TargetMission,
} from '../types/moosa';

export const INITIAL_TARGETS: TargetMission[] = [
  {
    id: 'target-shop',
    name: 'Checkout Sandbox',
    baseUrl: 'https://checkout-staging.acme-store.dev',
    allowedDomains: ['checkout-staging.acme-store.dev', 'api-staging.acme-store.dev'],
    authStatus: 'signed',
    authorizedBy: 'Maya Chen, VP Security',
    authStatement:
      'Authorized automated and manual security testing against staging checkout and API subdomains under MSA-2026-09.',
    signedAt: '2026-11-28',
    lastScanAt: '2 hours ago',
    credentialSetId: 'cred-1',
    loginFlowRecorded: true,
    pagesMapped: 42,
    newPathsCount: 3,
    schedule: 'nightly',
    monitoringPaused: false,
  },
  {
    id: 'target-portal',
    name: 'Partner Portal',
    baseUrl: 'https://partners.northstar-logistics.dev',
    allowedDomains: ['partners.northstar-logistics.dev'],
    authStatus: 'signed',
    authorizedBy: 'David Ortiz, Platform Lead',
    authStatement:
      'Scope limited to partner portal web routes and GraphQL gateway. Production database backups excluded.',
    signedAt: '2026-11-30',
    lastScanAt: 'Yesterday',
    credentialSetId: 'cred-2',
    loginFlowRecorded: true,
    pagesMapped: 19,
    newPathsCount: 1,
    schedule: 'weekly',
    monitoringPaused: false,
  },
  {
    id: 'target-billing',
    name: 'Invoice Microservice',
    baseUrl: 'https://billing-qa.acme-store.dev',
    allowedDomains: ['billing-qa.acme-store.dev'],
    authStatus: 'needs_signature',
    authorizedBy: '',
    authStatement: '',
    signedAt: null,
    lastScanAt: null,
    credentialSetId: null,
    loginFlowRecorded: false,
    pagesMapped: 0,
    newPathsCount: 0,
    schedule: 'on_deploy',
    monitoringPaused: false,
  },
];

export const INITIAL_ENDPOINTS: EndpointNode[] = [
  {
    id: 'ep-1',
    targetId: 'target-shop',
    path: '/',
    method: 'GET',
    category: 'Page',
    statusCode: 200,
    isNewSinceLastCrawl: false,
    params: [],
    parentId: null,
    x: 400,
    y: 52,
  },
  {
    id: 'ep-2',
    targetId: 'target-shop',
    path: '/login',
    method: 'GET',
    category: 'Page',
    statusCode: 200,
    isNewSinceLastCrawl: false,
    params: ['redirect_to'],
    parentId: 'ep-1',
    x: 165,
    y: 160,
  },
  {
    id: 'ep-3',
    targetId: 'target-shop',
    path: '/api/users/42',
    method: 'GET',
    category: 'API',
    statusCode: 200,
    isNewSinceLastCrawl: false,
    params: ['include_meta'],
    parentId: 'ep-1',
    x: 400,
    y: 160,
  },
  {
    id: 'ep-4',
    targetId: 'target-shop',
    path: '/graphql',
    method: 'OPTIONS',
    category: 'GraphQL',
    statusCode: 204,
    isNewSinceLastCrawl: false,
    params: ['operationName'],
    parentId: 'ep-1',
    x: 635,
    y: 160,
  },
  {
    id: 'ep-5',
    targetId: 'target-shop',
    path: '/api/v2/export',
    method: 'GET',
    category: 'API',
    statusCode: 200,
    isNewSinceLastCrawl: true,
    params: ['format', 'org_id'],
    parentId: 'ep-3',
    x: 190,
    y: 280,
  },
  {
    id: 'ep-6',
    targetId: 'target-shop',
    path: '/api/webhooks/preview',
    method: 'HEAD',
    category: 'API',
    statusCode: 200,
    isNewSinceLastCrawl: true,
    params: ['callback_url'],
    parentId: 'ep-3',
    x: 430,
    y: 280,
  },
  {
    id: 'ep-7',
    targetId: 'target-shop',
    path: '/ws/cart-sync',
    method: 'GET',
    category: 'WebSocket',
    statusCode: 101,
    isNewSinceLastCrawl: true,
    params: ['session_id'],
    parentId: 'ep-4',
    x: 670,
    y: 280,
  },
  {
    id: 'ep-8',
    targetId: 'target-portal',
    path: '/',
    method: 'GET',
    category: 'Page',
    statusCode: 200,
    isNewSinceLastCrawl: false,
    params: [],
    parentId: null,
    x: 400,
    y: 55,
  },
  {
    id: 'ep-9',
    targetId: 'target-portal',
    path: '/api/shipments/track',
    method: 'GET',
    category: 'API',
    statusCode: 200,
    isNewSinceLastCrawl: true,
    params: ['tracking_id'],
    parentId: 'ep-8',
    x: 240,
    y: 185,
  },
  {
    id: 'ep-10',
    targetId: 'target-portal',
    path: '/graphql/invoices',
    method: 'OPTIONS',
    category: 'GraphQL',
    statusCode: 204,
    isNewSinceLastCrawl: false,
    params: ['query'],
    parentId: 'ep-8',
    x: 560,
    y: 185,
  },
];

export const INITIAL_FINDINGS: Finding[] = [
  {
    id: 'find-1',
    targetId: 'target-shop',
    title: 'Broken Object Level Authorization on Invoice Export',
    severity: 'Critical',
    status: 'Validated',
    affectedUrl: 'https://api-staging.acme-store.dev/api/v2/export?org_id=1042',
    owaspTag: 'API1:2023 BOLA',
    complianceTags: ['OWASP Top 10', 'API Top 10', 'SOC 2', 'PCI-DSS'],
    retestCount: 3,
    filePointer: 'src/routes/exportController.ts:84',
    executiveSummary:
      'An authenticated user can download CSV invoice records belonging to another organization simply by changing the org_id query parameter.',
    remediation:
      'Enforce tenant ownership checks against req.user.organizationId inside exportController.ts before querying invoice records.',
    proofBundle: {
      screenshotSummary:
        'Sandbox replay captured cross-tenant CSV payload returned for org_id=1042 while authenticated as org_id=1001.',
      sandboxEndpoint: 'GET /api/v2/export?org_id=1042&format=json',
      sandboxPayload: 'Authorization: Bearer tok_tenant_1001_sandbox',
      sandboxResult: 'HTTP 200 OK — Returned 14 invoice rows belonging to Acme Tenant #1042',
      requestLog: `GET /api/v2/export?org_id=1042&format=json HTTP/1.1
Host: api-staging.acme-store.dev
Authorization: Bearer tok_tenant_1001_sandbox
X-Moosa-Replay: sandbox-isolated`,
      responseLog: `HTTP/1.1 200 OK
Content-Type: application/json
X-Tenant-Served: 1042

{
  "organization": "Northwind Manufacturing",
  "invoices": [
    { "id": "INV-9910", "totalCents": 482000, "billingEmail": "ap@northwind.example" }
  ]
}`,
      executionTrace: [
        '00:00.112 — Authenticated as low-privilege user in org_id=1001.',
        '00:00.245 — Replaced org_id=1001 with org_id=1042 in sealed replay container.',
        '00:00.388 — Server returned HTTP 200 with foreign tenant billing records (expected HTTP 403).',
        '00:00.510 — Validator Bot confirmed deterministic reproduction 3/3 times.',
      ],
      pocScript: `curl -sS "https://api-staging.acme-store.dev/api/v2/export?org_id=1042&format=json" \\
  -H "Authorization: Bearer $MOOSA_SANDBOX_TOKEN"`,
    },
  },
  {
    id: 'find-2',
    targetId: 'target-shop',
    title: 'Server-Side Request Forgery in Webhook Preview',
    severity: 'High',
    status: 'New',
    affectedUrl: 'https://api-staging.acme-store.dev/api/webhooks/preview',
    owaspTag: 'A10:2021 SSRF',
    complianceTags: ['OWASP Top 10', 'API Top 10', 'ISO 27001'],
    retestCount: 2,
    filePointer: 'src/services/webhookTester.ts:41',
    executiveSummary:
      'The webhook preview endpoint fetches arbitrary internal URLs without blocking link-local metadata ranges.',
    remediation:
      'Validate resolved IP addresses against private/link-local CIDR blocks and disable HTTP redirects on outbound fetch calls.',
    proofBundle: {
      screenshotSummary:
        'Sandbox canary server received an internal metadata probe triggered by the webhook preview endpoint.',
      sandboxEndpoint: 'POST /api/webhooks/preview',
      sandboxPayload: '{"callback_url":"http://169.254.169.254/latest/meta-data/"}',
      sandboxResult: 'Outbound request observed by sandbox network tap (HTTP 200 echo)',
      requestLog: `POST /api/webhooks/preview HTTP/1.1
Host: api-staging.acme-store.dev
Content-Type: application/json

{"callback_url":"http://127.0.0.1:9100/moosa-ssrf-canary"}`,
      responseLog: `HTTP/1.1 200 OK
Content-Type: application/json

{"reachable":true,"upstreamStatus":200,"snippet":"moosa-canary-ack"}`,
      executionTrace: [
        '00:00.094 — Submitted loopback canary URL to webhook preview.',
        '00:00.210 — Isolated canary listener recorded inbound GET /moosa-ssrf-canary.',
        '00:00.305 — Response reflected canary body back to client.',
      ],
      pocScript: `curl -X POST "https://api-staging.acme-store.dev/api/webhooks/preview" \\
  -H "Content-Type: application/json" \\
  -d '{"callback_url":"http://127.0.0.1:9100/moosa-ssrf-canary"}'`,
    },
  },
  {
    id: 'find-3',
    targetId: 'target-shop',
    title: 'Reflected Open Redirect on Post-Login Parameter',
    severity: 'Medium',
    status: 'Validated',
    affectedUrl: 'https://checkout-staging.acme-store.dev/login?redirect_to=//evil.example',
    owaspTag: 'A01:2021 Access Control',
    complianceTags: ['OWASP Top 10', 'GDPR'],
    retestCount: 3,
    filePointer: 'src/middleware/authRedirect.ts:19',
    executiveSummary:
      'Protocol-relative URLs in redirect_to bypass host validation after sign-in, enabling phishing redirects.',
    remediation:
      'Enforce an explicit allowlist of relative paths starting with a single "/" and reject "//" prefixes.',
    proofBundle: {
      screenshotSummary:
        'Headless browser replay followed Location header to external phishing test domain after valid login.',
      sandboxEndpoint: 'GET /login?redirect_to=//canary.invalid/phish',
      sandboxPayload: 'redirect_to=//canary.invalid/phish',
      sandboxResult: 'HTTP 302 Location: //canary.invalid/phish',
      requestLog: `GET /login?redirect_to=//canary.invalid/phish HTTP/1.1
Host: checkout-staging.acme-store.dev`,
      responseLog: `HTTP/1.1 302 Found
Location: //canary.invalid/phish`,
      executionTrace: [
        '00:00.080 — Loaded /login with protocol-relative redirect_to payload.',
        '00:00.290 — Submitted sandbox test credentials.',
        '00:00.415 — Browser navigated off-origin to canary.invalid.',
      ],
      pocScript: `curl -i "https://checkout-staging.acme-store.dev/login?redirect_to=//canary.invalid/phish"`,
    },
  },
  {
    id: 'find-4',
    targetId: 'target-portal',
    title: 'GraphQL Introspection Enabled in Staging Gateway',
    severity: 'Low',
    status: 'Fixed',
    affectedUrl: 'https://partners.northstar-logistics.dev/graphql/invoices',
    owaspTag: 'A05:2021 Misconfig',
    complianceTags: ['API Top 10', 'SOC 2'],
    retestCount: 2,
    filePointer: 'src/graphql/server.ts:27',
    executiveSummary:
      'Full GraphQL schema introspection queries were previously accessible without an admin role.',
    remediation: 'Disabled __schema introspection queries outside local development.',
    proofBundle: {
      screenshotSummary: 'Verified __schema query now returns HTTP 400 Introspection Disabled.',
      sandboxEndpoint: 'POST /graphql/invoices',
      sandboxPayload: '{"query":"{ __schema { types { name } } }"}',
      sandboxResult: 'HTTP 400 Bad Request (Fix verified)',
      requestLog: `POST /graphql/invoices HTTP/1.1
Host: partners.northstar-logistics.dev
Content-Type: application/json

{"query":"{ __schema { types { name } } }"}`,
      responseLog: `HTTP/1.1 400 Bad Request
Content-Type: application/json

{"errors":[{"message":"GraphQL introspection is disabled in this environment."}]}`,
      executionTrace: [
        '00:00.120 — Sent standard __schema query.',
        '00:00.210 — Received rejection after patch deployment.',
      ],
      pocScript: `curl -X POST "https://partners.northstar-logistics.dev/graphql/invoices" \\
  -H "Content-Type: application/json" \\
  -d '{"query":"{ __schema { types { name } } }"}'`,
    },
  },
  {
    id: 'find-5',
    targetId: 'target-shop',
    title: 'Verbose Stack Trace Exposed on Token Refresh Error',
    severity: 'Info',
    status: 'Regression-Locked',
    affectedUrl: 'https://api-staging.acme-store.dev/api/auth/refresh',
    owaspTag: 'A05:2021 Misconfig',
    complianceTags: ['HIPAA', 'ISO 27001'],
    retestCount: 4,
    filePointer: 'src/middleware/errorHandler.ts:14',
    executiveSummary:
      'Malformed refresh tokens previously leaked internal Express stack frames; now locked by regression test.',
    remediation: 'Sanitize 500 JSON responses in non-local environments.',
    proofBundle: {
      screenshotSummary: 'Regression suite asserts generic error envelope on malformed token.',
      sandboxEndpoint: 'POST /api/auth/refresh',
      sandboxPayload: '{"token":"malformed.jwt.payload"}',
      sandboxResult: 'HTTP 400 {"error":"Invalid refresh token"} (Regression-Locked)',
      requestLog: `POST /api/auth/refresh HTTP/1.1
Host: api-staging.acme-store.dev
Content-Type: application/json

{"token":"malformed.jwt.payload"}`,
      responseLog: `HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":"Invalid refresh token"}`,
      executionTrace: [
        '00:00.060 — Replayed malformed token payload.',
        '00:00.145 — Verified no internal stack trace appears in JSON body.',
      ],
      pocScript: `curl -X POST "https://api-staging.acme-store.dev/api/auth/refresh" \\
  -H "Content-Type: application/json" \\
  -d '{"token":"malformed.jwt.payload"}'`,
    },
  },
];

export const INITIAL_AGENTS: AgentMember[] = [
  {
    id: 'recon-bot',
    name: 'Recon Bot',
    role: 'Surface Mapper',
    motto: 'Scouts first, asks questions never.',
    status: 'active',
    currentAction: 'Mapping GET /api/v2/export parameters',
  },
  {
    id: 'exploit-bot',
    name: 'Exploit Bot',
    role: 'Lock Prober',
    motto: 'Tries the locks. Gently.',
    status: 'active',
    currentAction: 'Testing tenant isolation on /api/users/42',
  },
  {
    id: 'chain-bot',
    name: 'Chain-Builder Bot',
    role: 'Path Linker',
    motto: 'Connects the dots between two small oopsies and one big one.',
    status: 'active',
    currentAction: 'Linking open redirect to OAuth token flow',
  },
  {
    id: 'validator-bot',
    name: 'Validator Bot',
    role: 'Sandbox Skeptic',
    motto: "The skeptic. Doesn't believe a finding until it sees it happen twice.",
    status: 'active',
    currentAction: 'Replaying BOLA proof in sealed container (3/3)',
  },
  {
    id: 'instinct-bot',
    name: 'Instinct Bot',
    role: 'Anomaly Hunter',
    motto: 'The weird one. Pokes at stuff for no reason and is usually right.',
    status: 'standby',
    currentAction: 'Idle — watching WebSocket handshake headers',
  },
];

export const INITIAL_FEED: FeedEntry[] = [
  {
    id: 'feed-1',
    timestamp: '21:31:04',
    agent: 'Recon Bot',
    message: 'crawled checkout-staging.acme-store.dev — found 3 new crumbs',
    kind: 'info',
  },
  {
    id: 'feed-2',
    timestamp: '21:31:18',
    agent: 'Exploit Bot',
    message: 'poking /api/users/42 … found something interesting',
    kind: 'interesting',
  },
  {
    id: 'feed-3',
    timestamp: '21:31:42',
    agent: 'Validator Bot',
    message: 're-tested Broken Object Level Authorization 3x — confirmed live',
    kind: 'validated',
  },
  {
    id: 'feed-4',
    timestamp: '21:32:05',
    agent: 'Validator Bot',
    message: 'swept away 12 noisy false positives that failed sandbox replay',
    kind: 'info',
  },
];

export const INITIAL_PROXY_LOGS: ProxyRequest[] = [
  {
    id: 'pr-1',
    targetId: 'target-shop',
    method: 'POST',
    url: '/api/auth/refresh?token=expired_v1',
    status: 500,
    params: ['token', 'device_id'],
    durationMs: 148,
    timestamp: '21:29:11',
    requestRaw: `POST /api/auth/refresh?token=expired_v1 HTTP/1.1
Host: api-staging.acme-store.dev
Content-Type: application/json

{"device_id":"web-04"}`,
    responseRaw: `HTTP/1.1 500 Internal Server Error
Content-Type: application/json

{"error":"Token signature verification threw unexpected state"}`,
  },
  {
    id: 'pr-2',
    targetId: 'target-shop',
    method: 'GET',
    url: '/api/v2/export?org_id=1042&format=json',
    status: 200,
    params: ['org_id', 'format'],
    durationMs: 92,
    timestamp: '21:30:04',
    requestRaw: `GET /api/v2/export?org_id=1042&format=json HTTP/1.1
Host: api-staging.acme-store.dev
Authorization: Bearer tok_tenant_1001_sandbox`,
    responseRaw: `HTTP/1.1 200 OK
Content-Type: application/json

{"organization":"Northwind Manufacturing","count":14}`,
  },
  {
    id: 'pr-3',
    targetId: 'target-shop',
    method: 'POST',
    url: '/api/webhooks/preview',
    status: 200,
    params: ['callback_url'],
    durationMs: 214,
    timestamp: '21:30:40',
    requestRaw: `POST /api/webhooks/preview HTTP/1.1
Host: api-staging.acme-store.dev
Content-Type: application/json

{"callback_url":"http://127.0.0.1:9100/moosa-ssrf-canary"}`,
    responseRaw: `HTTP/1.1 200 OK
Content-Type: application/json

{"reachable":true,"upstreamStatus":200}`,
  },
  {
    id: 'pr-4',
    targetId: 'target-shop',
    method: 'GET',
    url: '/login?redirect_to=//canary.invalid/phish',
    status: 302,
    params: ['redirect_to'],
    durationMs: 34,
    timestamp: '21:31:12',
    requestRaw: `GET /login?redirect_to=//canary.invalid/phish HTTP/1.1
Host: checkout-staging.acme-store.dev`,
    responseRaw: `HTTP/1.1 302 Found
Location: //canary.invalid/phish`,
  },
  {
    id: 'pr-5',
    targetId: 'target-shop',
    method: 'GET',
    url: '/api/users/42?token=view_only',
    status: 403,
    params: ['token'],
    durationMs: 22,
    timestamp: '21:31:55',
    requestRaw: `GET /api/users/42?token=view_only HTTP/1.1
Host: api-staging.acme-store.dev`,
    responseRaw: `HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":"Missing scope read:profile"}`,
  },
];

export const INITIAL_AUTOMATION_NODES: AutomationNode[] = [
  {
    id: 'node-1',
    kind: 'trigger',
    title: 'On New Endpoint',
    subtitle: 'Trigger when Treasure Map finds a path',
  },
  {
    id: 'node-2',
    kind: 'recon',
    title: 'Extract Params',
    subtitle: 'Parse query & JSON body keys',
  },
  {
    id: 'node-3',
    kind: 'filter',
    title: 'Scope Guard Check',
    subtitle: 'Drop any URL outside Allowed Domains',
  },
  {
    id: 'node-4',
    kind: 'exploit',
    title: 'BOLA Probe',
    subtitle: 'Swap numeric IDs with secondary test user',
  },
  {
    id: 'node-5',
    kind: 'notify',
    title: 'Send to Bug Jar',
    subtitle: 'Require Validator Bot 2x replay first',
  },
];

export const INITIAL_PLUGINS: PluginItem[] = [
  {
    id: 'plug-jwt',
    name: 'JWT Algorithm Confuser',
    category: 'Auth',
    description: 'Tests alg:none and RS256-to-HS256 key confusion safely inside sandboxed targets.',
    installed: true,
    author: 'MOOSA Core',
  },
  {
    id: 'plug-gql',
    name: 'GraphQL Field Fuzzer',
    category: 'API',
    description: 'Enumerates alias batching limits and nested query depth cost.',
    installed: true,
    author: 'MOOSA Core',
  },
  {
    id: 'plug-cors',
    name: 'CORS Origin Sniffer',
    category: 'Headers',
    description: 'Checks Access-Control-Allow-Origin reflection with credentialed requests.',
    installed: false,
    author: 'Community Verified',
  },
  {
    id: 'plug-ssrf',
    name: 'SSRF Canary Listener',
    category: 'Network',
    description: 'Spins up an ephemeral per-run DNS & HTTP callback catcher.',
    installed: false,
    author: 'MOOSA Core',
  },
];

export const INITIAL_ALERT_CHANNELS: AlertChannel[] = [
  { id: 'slack', name: 'Slack', enabled: true, destination: '#sec-alerts-staging' },
  { id: 'jira', name: 'Jira', enabled: true, destination: 'SEC-BOARD (Auto-create on High+)' },
  { id: 'linear', name: 'Linear', enabled: false, destination: 'Security Triage Team' },
  { id: 'email', name: 'Email', enabled: true, destination: 'secops@acme-store.dev' },
  { id: 'webhook', name: 'Webhook', enabled: false, destination: 'https://hooks.internal.dev/moosa' },
];

export const INITIAL_CREDENTIALS: CredentialSet[] = [
  {
    id: 'cred-1',
    name: 'Staging Shopper + Org Admin',
    type: 'Token',
    identifier: 'qa-admin@acme-store.dev (Bearer JWT)',
    updatedAt: 'Refreshed 14m ago',
  },
  {
    id: 'cred-2',
    name: 'Partner OAuth Flow',
    type: 'Custom Flow',
    identifier: 'partner-sandbox@northstar.dev (Recorded 4 steps)',
    updatedAt: 'Refreshed 2h ago',
  },
];

export const INITIAL_API_KEYS: ApiKeyEntry[] = [
  {
    id: 'key-1',
    name: 'Cursor MCP Local Bridge',
    maskedKey: 'moosa_live_9f4a••••••••7c21',
    createdAt: '2026-11-24',
  },
];
