import {
  EndpointCategory,
  EndpointNode,
  Finding,
  FindingStatus,
  ModelProvider,
  ProxyRequest,
  Severity,
  TargetMission,
} from '../types/moosa';

export function parseAllowedDomains(input: string): string[] {
  return input
    .split(',')
    .map((d) =>
      d
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, '')
        .split('/')[0]
        .split(':')[0]
    )
    .filter((d, idx, arr) => Boolean(d) && arr.indexOf(d) === idx);
}

export function isUrlInScope(rawUrl: string, allowedDomains: string[]): boolean {
  if (!rawUrl || allowedDomains.length === 0) return false;
  try {
    const normalized = rawUrl.startsWith('http://') || rawUrl.startsWith('https://')
      ? rawUrl
      : `https://${rawUrl}`;
    const parsed = new URL(normalized);
    const host = parsed.hostname.toLowerCase();
    return allowedDomains.some((domain) => {
      const clean = domain.toLowerCase().trim();
      return host === clean || host.endsWith(`.${clean}`);
    });
  } catch {
    return false;
  }
}

export function canRunScan(target: TargetMission | undefined): {
  allowed: boolean;
  reason: string;
} {
  if (!target) {
    return {
      allowed: false,
      reason: 'Select a target mission first before starting a scan.',
    };
  }
  if (target.authStatus !== 'signed') {
    return {
      allowed: false,
      reason:
        "Scan blocked — this mission doesn't have a signed permission slip yet.",
    };
  }
  return { allowed: true, reason: '' };
}

export function validateNewMissionStep1(name: string, baseUrl: string): string | null {
  if (!name.trim()) return 'Give this mission a clear name first.';
  if (!baseUrl.trim()) return 'Enter a base URL (for example, https://my-cool-app.com).';
  try {
    const u = new URL(baseUrl.trim());
    if (u.protocol !== 'http:' && u.protocol !== 'https:') {
      return 'Base URL must start with http:// or https://.';
    }
  } catch {
    return 'Enter a valid URL starting with https:// or http://.';
  }
  return null;
}

export function validatePermissionSlip(
  authorizedBy: string,
  statement: string
): string | null {
  if (!authorizedBy.trim()) {
    return 'Please enter the name of the person authorizing this scan.';
  }
  if (statement.trim().length < 12) {
    return 'Please provide a written authorization statement (at least 12 characters).';
  }
  return null;
}

export function filterFindings(
  findings: Finding[],
  options: {
    severity?: Severity | 'All';
    status?: FindingStatus | 'All';
    targetId?: string | 'All';
    owasp?: string | 'All';
    search?: string;
  }
): Finding[] {
  const q = (options.search ?? '').trim().toLowerCase();
  return findings.filter((f) => {
    if (options.severity && options.severity !== 'All' && f.severity !== options.severity) {
      return false;
    }
    if (options.status && options.status !== 'All' && f.status !== options.status) {
      return false;
    }
    if (options.targetId && options.targetId !== 'All' && f.targetId !== options.targetId) {
      return false;
    }
    if (options.owasp && options.owasp !== 'All' && f.owaspTag !== options.owasp) {
      return false;
    }
    if (q) {
      const hay = `${f.title} ${f.affectedUrl} ${f.owaspTag}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterEndpoints(
  endpoints: EndpointNode[],
  targetId: string,
  category: EndpointCategory | 'All'
): EndpointNode[] {
  return endpoints.filter((ep) => {
    if (ep.targetId !== targetId) return false;
    if (category !== 'All' && ep.category !== category) return false;
    return true;
  });
}

export function filterProxyLogs(logs: ProxyRequest[], query: string): ProxyRequest[] {
  const trimmed = query.trim();
  if (!trimmed) return logs;

  const tokens = trimmed.split(/\s+/);
  return logs.filter((log) => {
    return tokens.every((token) => {
      const lower = token.toLowerCase();
      if (lower.startsWith('status:')) {
        const val = lower.slice('status:'.length);
        return String(log.status).startsWith(val);
      }
      if (lower.startsWith('param:')) {
        const val = lower.slice('param:'.length);
        return log.params.some((p) => p.toLowerCase().includes(val));
      }
      if (lower.startsWith('method:')) {
        const val = lower.slice('method:'.length);
        return log.method.toLowerCase() === val;
      }
      const combined = `${log.method} ${log.url} ${log.status} ${log.params.join(' ')}`.toLowerCase();
      return combined.includes(lower);
    });
  });
}

export function estimateScanCost(
  provider: ModelProvider,
  reasoningEffort: number,
  parallelAgents: number
): number {
  const providerMult: Record<ModelProvider, number> = {
    OpenAI: 1.15,
    Anthropic: 1.25,
    Google: 0.9,
    Local: 0.0,
  };
  const base = 0.08 + (reasoningEffort / 100) * 0.45 + parallelAgents * 0.035;
  return Number((base * providerMult[provider]).toFixed(2));
}

export interface ReportSummary {
  grade: string;
  riskLabel: 'Low Risk' | 'Moderate Risk' | 'Elevated Risk' | 'High Risk';
  openCritical: number;
  openHigh: number;
  openMedium: number;
  openLow: number;
  openInfo: number;
  fixedCount: number;
  totalCount: number;
}

export function computeReportSummary(findings: Finding[]): ReportSummary {
  const isOpen = (f: Finding) => f.status === 'New' || f.status === 'Validated';
  const openCritical = findings.filter((f) => isOpen(f) && f.severity === 'Critical').length;
  const openHigh = findings.filter((f) => isOpen(f) && f.severity === 'High').length;
  const openMedium = findings.filter((f) => isOpen(f) && f.severity === 'Medium').length;
  const openLow = findings.filter((f) => isOpen(f) && f.severity === 'Low').length;
  const openInfo = findings.filter((f) => isOpen(f) && f.severity === 'Info').length;
  const fixedCount = findings.filter(
    (f) => f.status === 'Fixed' || f.status === 'Regression-Locked'
  ).length;

  const penalty =
    openCritical * 28 + openHigh * 14 + openMedium * 6 + openLow * 2;
  const score = Math.max(0, 100 - penalty);

  let grade = 'A+';
  if (score < 45) grade = 'D';
  else if (score < 60) grade = 'C';
  else if (score < 72) grade = 'B-';
  else if (score < 82) grade = 'B';
  else if (score < 88) grade = 'B+';
  else if (score < 94) grade = 'A-';
  else if (score < 98) grade = 'A';

  let riskLabel: ReportSummary['riskLabel'] = 'Low Risk';
  if (openCritical > 0) riskLabel = 'High Risk';
  else if (openHigh > 0) riskLabel = 'Elevated Risk';
  else if (openMedium > 0) riskLabel = 'Moderate Risk';

  return {
    grade,
    riskLabel,
    openCritical,
    openHigh,
    openMedium,
    openLow,
    openInfo,
    fixedCount,
    totalCount: findings.length,
  };
}
