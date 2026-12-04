import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canRunScan,
  computeReportSummary,
  estimateScanCost,
  filterEndpoints,
  filterFindings,
  filterProxyLogs,
  isUrlInScope,
  parseAllowedDomains,
  validateNewMissionStep1,
  validatePermissionSlip,
} from './moosaLogic';
import { EndpointNode, Finding, ProxyRequest, TargetMission } from '../types/moosa';

const signedTarget: TargetMission = {
  id: 't1',
  name: 'Example Portal',
  baseUrl: 'https://example.com',
  allowedDomains: ['example.com', 'api.example.com'],
  authStatus: 'signed',
  authorizedBy: 'Alex Rivera',
  authStatement: 'Approved staging security assessment.',
  signedAt: '2026-12-01',
  lastScanAt: '2 hours ago',
  credentialSetId: null,
  loginFlowRecorded: false,
  pagesMapped: 12,
  newPathsCount: 2,
  schedule: 'nightly',
  monitoringPaused: false,
};

test('parseAllowedDomains normalizes comma-separated URLs and domains', () => {
  assert.deepEqual(
    parseAllowedDomains('https://App.Example.com/login, api.example.com:8443/v1 , app.example.com'),
    ['app.example.com', 'api.example.com']
  );
});

test('isUrlInScope allows exact and subdomain matches and blocks external hosts', () => {
  assert.equal(isUrlInScope('https://example.com/api/users', ['example.com']), true);
  assert.equal(isUrlInScope('https://sub.example.com/health', ['example.com']), true);
  assert.equal(isUrlInScope('https://evil-example.com/hook', ['example.com']), false);
  assert.equal(isUrlInScope('not a url', ['example.com']), false);
});

test('canRunScan blocks unsigned and revoked targets and permits signed targets', () => {
  assert.equal(canRunScan(signedTarget).allowed, true);
  assert.equal(
    canRunScan({ ...signedTarget, authStatus: 'needs_signature' }).allowed,
    false
  );
  assert.equal(
    canRunScan({ ...signedTarget, authStatus: 'revoked' }).allowed,
    false
  );
});

test('wizard and permission slip validators enforce required fields', () => {
  assert.ok(validateNewMissionStep1('', 'https://a.com'));
  assert.ok(validateNewMissionStep1('Test', 'ftp://a.com'));
  assert.equal(validateNewMissionStep1('Test', 'https://a.com'), null);

  assert.ok(validatePermissionSlip('', 'Valid authorization text'));
  assert.ok(validatePermissionSlip('Jane', 'too short'));
  assert.equal(
    validatePermissionSlip('Jane Doe', 'Authorized in Q4 security review.'),
    null
  );
});

test('filterProxyLogs supports status:500 and param:token syntax', () => {
  const logs: ProxyRequest[] = [
    {
      id: 'p1',
      targetId: 't1',
      method: 'POST',
      url: '/api/auth/refresh?token=abc',
      status: 500,
      params: ['token', 'grant_type'],
      durationMs: 142,
      timestamp: '21:10:02',
      requestRaw: '',
      responseRaw: '',
    },
    {
      id: 'p2',
      targetId: 't1',
      method: 'GET',
      url: '/api/users',
      status: 200,
      params: ['page'],
      durationMs: 28,
      timestamp: '21:10:05',
      requestRaw: '',
      responseRaw: '',
    },
  ];
  assert.equal(filterProxyLogs(logs, 'status:500').length, 1);
  assert.equal(filterProxyLogs(logs, 'param:token').length, 1);
  assert.equal(filterProxyLogs(logs, 'status:200 param:token').length, 0);
});

test('computeReportSummary and filterFindings reflect severity and status', () => {
  const sampleProof = {
    screenshotSummary: 'ok',
    sandboxEndpoint: '/x',
    sandboxPayload: 'p',
    sandboxResult: 'r',
    requestLog: 'GET /x',
    responseLog: '200 OK',
    executionTrace: ['step 1'],
    pocScript: 'curl /x',
  };
  const findings: Finding[] = [
    {
      id: 'f1',
      targetId: 't1',
      title: 'IDOR on user export',
      severity: 'High',
      status: 'Validated',
      affectedUrl: '/api/users/42',
      owaspTag: 'API1:2023 BOLA',
      complianceTags: ['OWASP Top 10', 'SOC 2'],
      retestCount: 3,
      filePointer: 'src/routes/users.ts:48',
      executiveSummary: 'Access check missing.',
      remediation: 'Verify ownership.',
      proofBundle: sampleProof,
    },
    {
      id: 'f2',
      targetId: 't1',
      title: 'Missing CSP Header',
      severity: 'Low',
      status: 'Fixed',
      affectedUrl: '/',
      owaspTag: 'A05:2021 Misconfig',
      complianceTags: ['ISO 27001'],
      retestCount: 2,
      filePointer: 'src/server.ts:12',
      executiveSummary: 'Header fixed.',
      remediation: 'Added CSP.',
      proofBundle: sampleProof,
    },
  ];

  const summary = computeReportSummary(findings);
  assert.equal(summary.openHigh, 1);
  assert.equal(summary.fixedCount, 1);
  assert.equal(summary.grade, 'B+');
  assert.equal(summary.riskLabel, 'Elevated Risk');

  assert.equal(filterFindings(findings, { severity: 'High' }).length, 1);
  assert.equal(filterFindings(findings, { status: 'Fixed' }).length, 1);
  assert.equal(
    filterFindings(findings, {
      targetId: 't1',
      owasp: 'API1:2023 BOLA',
      search: 'user export',
    }).length,
    1
  );
  assert.equal(filterFindings(findings, { targetId: 'other-target' }).length, 0);
});

test('estimateScanCost scales with provider and returns 0 for Local', () => {
  assert.equal(estimateScanCost('Local', 80, 6), 0);
  assert.ok(estimateScanCost('Anthropic', 80, 4) > estimateScanCost('Google', 40, 2));
});

test('canRunScan blocks undefined target and isUrlInScope handles empty/schemeless inputs', () => {
  assert.equal(canRunScan(undefined).allowed, false);
  assert.equal(isUrlInScope('', ['example.com']), false);
  assert.equal(isUrlInScope('https://example.com', []), false);
  assert.equal(isUrlInScope('api.example.com/v1/health', ['example.com']), true);
});

test('isUrlInScope resists URL userinfo spoofing, suffix tricks, and handles ports', () => {
  assert.equal(isUrlInScope('https://example.com@evil.com/steal', ['example.com']), false);
  assert.equal(isUrlInScope('https://example.com.evil.com/graphql', ['example.com']), false);
  assert.equal(isUrlInScope('https://api.example.com:8443/graphql', ['example.com']), true);
});

test('filterEndpoints filters by targetId and category', () => {
  const nodes: EndpointNode[] = [
    {
      id: 'e1',
      targetId: 't1',
      path: '/',
      method: 'GET',
      category: 'Page',
      statusCode: 200,
      isNewSinceLastCrawl: false,
      params: [],
      parentId: null,
      x: 0,
      y: 0,
    },
    {
      id: 'e2',
      targetId: 't1',
      path: '/api/users',
      method: 'GET',
      category: 'API',
      statusCode: 200,
      isNewSinceLastCrawl: true,
      params: ['id'],
      parentId: 'e1',
      x: 100,
      y: 100,
    },
    {
      id: 'e3',
      targetId: 't2',
      path: '/graphql',
      method: 'HEAD',
      category: 'GraphQL',
      statusCode: 200,
      isNewSinceLastCrawl: false,
      params: [],
      parentId: null,
      x: 0,
      y: 0,
    },
  ];

  assert.equal(filterEndpoints(nodes, 't1', 'All').length, 2);
  assert.equal(filterEndpoints(nodes, 't1', 'API').length, 1);
  assert.equal(filterEndpoints(nodes, 't2', 'GraphQL').length, 1);
});

test('filterProxyLogs supports method: prefix and empty query', () => {
  const logs: ProxyRequest[] = [
    {
      id: 'p1',
      targetId: 't1',
      method: 'POST',
      url: '/api/login',
      status: 200,
      params: ['email'],
      durationMs: 50,
      timestamp: '10:00:00',
      requestRaw: '',
      responseRaw: '',
    },
    {
      id: 'p2',
      targetId: 't1',
      method: 'GET',
      url: '/api/me',
      status: 200,
      params: [],
      durationMs: 12,
      timestamp: '10:00:01',
      requestRaw: '',
      responseRaw: '',
    },
  ];
  assert.equal(filterProxyLogs(logs, '   ').length, 2);
  assert.equal(filterProxyLogs(logs, 'method:post').length, 1);
  assert.equal(filterProxyLogs(logs, 'method:get /api/me').length, 1);
});

test('computeReportSummary handles Critical findings and Regression-Locked status', () => {
  const sampleProof = {
    screenshotSummary: 'ok',
    sandboxEndpoint: '/x',
    sandboxPayload: 'p',
    sandboxResult: 'r',
    requestLog: 'GET /x',
    responseLog: '200 OK',
    executionTrace: ['step 1'],
    pocScript: 'curl /x',
  };
  const findings: Finding[] = [
    {
      id: 'f1',
      targetId: 't1',
      title: 'RCE in webhook',
      severity: 'Critical',
      status: 'New',
      affectedUrl: '/api/hook',
      owaspTag: 'A03:2021 Injection',
      complianceTags: ['SOC 2'],
      retestCount: 1,
      filePointer: 'src/hook.ts:10',
      executiveSummary: 'Command injection.',
      remediation: 'Sanitize input.',
      proofBundle: sampleProof,
    },
    {
      id: 'f2',
      targetId: 't1',
      title: 'SQLi in search',
      severity: 'Critical',
      status: 'New',
      affectedUrl: '/api/search',
      owaspTag: 'A03:2021 Injection',
      complianceTags: ['SOC 2'],
      retestCount: 1,
      filePointer: 'src/search.ts:20',
      executiveSummary: 'Unsanitized query.',
      remediation: 'Use parameterized queries.',
      proofBundle: sampleProof,
    },
    {
      id: 'f3',
      targetId: 't1',
      title: 'Old XSS',
      severity: 'Medium',
      status: 'Regression-Locked',
      affectedUrl: '/profile',
      owaspTag: 'A03:2021 XSS',
      complianceTags: ['OWASP Top 10'],
      retestCount: 4,
      filePointer: 'src/profile.ts:5',
      executiveSummary: 'Fixed and locked.',
      remediation: 'Escaped output.',
      proofBundle: sampleProof,
    },
  ];

  const summary = computeReportSummary(findings);
  assert.equal(summary.openCritical, 2);
  assert.equal(summary.fixedCount, 1);
  assert.equal(summary.grade, 'D');
  assert.equal(summary.riskLabel, 'High Risk');
});
