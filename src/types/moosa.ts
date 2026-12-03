export type NavSection =
  | 'mission_control'
  | 'new_mission'
  | 'permission_slip'
  | 'treasure_map'
  | 'robot_squad'
  | 'bug_jar'
  | 'tinker_table'
  | 'report_card'
  | 'night_watch'
  | 'secret_vault';

export type AuthStatus = 'signed' | 'needs_signature' | 'revoked';

export type Severity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';

export type FindingStatus = 'New' | 'Validated' | 'Fixed' | 'Regression-Locked';

export type EndpointCategory = 'Page' | 'API' | 'GraphQL' | 'WebSocket';

export type ReconMethod = 'GET' | 'HEAD' | 'OPTIONS';

export type WatchSchedule = 'nightly' | 'weekly' | 'on_deploy';

export type ModelProvider = 'OpenAI' | 'Anthropic' | 'Google' | 'Local';

export interface TargetMission {
  id: string;
  name: string;
  baseUrl: string;
  allowedDomains: string[];
  authStatus: AuthStatus;
  authorizedBy: string;
  authStatement: string;
  signedAt: string | null;
  lastScanAt: string | null;
  credentialSetId: string | null;
  loginFlowRecorded: boolean;
  pagesMapped: number;
  newPathsCount: number;
  schedule: WatchSchedule;
  monitoringPaused: boolean;
}

export interface ProofBundle {
  screenshotSummary: string;
  sandboxEndpoint: string;
  sandboxPayload: string;
  sandboxResult: string;
  requestLog: string;
  responseLog: string;
  executionTrace: string[];
  pocScript: string;
}

export interface Finding {
  id: string;
  targetId: string;
  title: string;
  severity: Severity;
  status: FindingStatus;
  affectedUrl: string;
  owaspTag: string;
  complianceTags: string[];
  retestCount: number;
  filePointer: string;
  executiveSummary: string;
  remediation: string;
  proofBundle: ProofBundle;
}

export interface EndpointNode {
  id: string;
  targetId: string;
  path: string;
  method: ReconMethod;
  category: EndpointCategory;
  statusCode: number;
  isNewSinceLastCrawl: boolean;
  params: string[];
  parentId: string | null;
  x: number;
  y: number;
}

export interface AgentMember {
  id: string;
  name: string;
  role: string;
  motto: string;
  status: 'standby' | 'active';
  currentAction: string;
}

export interface FeedEntry {
  id: string;
  timestamp: string;
  agent: string;
  message: string;
  kind: 'info' | 'interesting' | 'blocked' | 'validated';
}

export interface ProxyRequest {
  id: string;
  targetId: string;
  method: string;
  url: string;
  status: number;
  params: string[];
  durationMs: number;
  timestamp: string;
  requestRaw: string;
  responseRaw: string;
}

export interface FuzzResult {
  id: string;
  payload: string;
  status: number;
  length: number;
  durationMs: number;
  flagged: boolean;
}

export interface AutomationNode {
  id: string;
  kind: 'trigger' | 'recon' | 'filter' | 'exploit' | 'notify';
  title: string;
  subtitle: string;
}

export interface PluginItem {
  id: string;
  name: string;
  category: string;
  description: string;
  installed: boolean;
  author: string;
}

export interface AlertChannel {
  id: 'slack' | 'jira' | 'linear' | 'email' | 'webhook';
  name: string;
  enabled: boolean;
  destination: string;
}

export interface CredentialSet {
  id: string;
  name: string;
  type: 'Basic' | 'Token' | 'SSO' | 'MFA' | 'Custom Flow';
  identifier: string;
  updatedAt: string;
}

export interface ApiKeyEntry {
  id: string;
  name: string;
  maskedKey: string;
  createdAt: string;
}
