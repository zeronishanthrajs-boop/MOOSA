import React, { useEffect, useState } from 'react';
import {
  Bot,
  Bug,
  Compass,
  FileCheck2,
  FileSignature,
  LayoutDashboard,
  Lock,
  Menu,
  Moon,
  Plus,
  Wrench,
  X,
} from 'lucide-react';
import {
  INITIAL_AGENTS,
  INITIAL_ALERT_CHANNELS,
  INITIAL_API_KEYS,
  INITIAL_AUTOMATION_NODES,
  INITIAL_CREDENTIALS,
  INITIAL_ENDPOINTS,
  INITIAL_FEED,
  INITIAL_FINDINGS,
  INITIAL_PLUGINS,
  INITIAL_PROXY_LOGS,
  INITIAL_TARGETS,
} from './data/seedData';
import {
  AlertChannel,
  ApiKeyEntry,
  AutomationNode,
  CredentialSet,
  EndpointNode,
  FeedEntry,
  Finding,
  FindingStatus,
  ModelProvider,
  NavSection,
  PluginItem,
  TargetMission,
  WatchSchedule,
} from './types/moosa';
import { canRunScan } from './utils/moosaLogic';
import { BugJarView } from './components/BugJarView';
import { MissionControlView } from './components/MissionControlView';
import { MooMascot } from './components/MooMascot';
import { NewMissionWizard } from './components/NewMissionWizard';
import { NightWatchView } from './components/NightWatchView';
import { PermissionSlipView } from './components/PermissionSlipView';
import { ReportCardView } from './components/ReportCardView';
import { RobotSquadView } from './components/RobotSquadView';
import { SecretVaultView } from './components/SecretVaultView';
import { TinkerTableView } from './components/TinkerTableView';
import { TreasureMapView } from './components/TreasureMapView';

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'mission_control',
    label: 'Mission Control',
    subtitle: 'Dashboard',
    icon: <LayoutDashboard className="w-4 h-4" />,
  },
  {
    id: 'new_mission',
    label: 'New Mission',
    subtitle: 'Target Registrar',
    icon: <Plus className="w-4 h-4" />,
  },
  {
    id: 'permission_slip',
    label: 'Permission Slip',
    subtitle: 'Scope Guard',
    icon: <FileSignature className="w-4 h-4" />,
  },
  {
    id: 'treasure_map',
    label: 'Treasure Map',
    subtitle: 'Recon & Mapping',
    icon: <Compass className="w-4 h-4" />,
  },
  {
    id: 'robot_squad',
    label: 'Robot Squad',
    subtitle: 'Agent Core',
    icon: <Bot className="w-4 h-4" />,
  },
  {
    id: 'bug_jar',
    label: 'Bug Jar',
    subtitle: 'Findings & Proof',
    icon: <Bug className="w-4 h-4" />,
  },
  {
    id: 'tinker_table',
    label: 'Tinker Table',
    subtitle: 'Manual Workbench',
    icon: <Wrench className="w-4 h-4" />,
  },
  {
    id: 'report_card',
    label: 'Report Card',
    subtitle: 'Compliance',
    icon: <FileCheck2 className="w-4 h-4" />,
  },
  {
    id: 'night_watch',
    label: 'Night Watch',
    subtitle: 'Monitoring',
    icon: <Moon className="w-4 h-4" />,
  },
  {
    id: 'secret_vault',
    label: 'Secret Vault',
    subtitle: 'Credentials',
    icon: <Lock className="w-4 h-4" />,
  },
];

export default function App() {
  const [section, setSection] = useState<NavSection>('mission_control');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [targets, setTargets] = useState<TargetMission[]>(INITIAL_TARGETS);
  const [savedTargetsBackup, setSavedTargetsBackup] = useState<TargetMission[] | null>(null);
  const [selectedTargetId, setSelectedTargetId] = useState<string>(INITIAL_TARGETS[0].id);
  const [endpoints, setEndpoints] = useState<EndpointNode[]>(INITIAL_ENDPOINTS);
  const [findings, setFindings] = useState<Finding[]>(INITIAL_FINDINGS);
  const [feed, setFeed] = useState<FeedEntry[]>(INITIAL_FEED);
  const [isScanning, setIsScanning] = useState(false);
  const [blockedBanner, setBlockedBanner] = useState<string | null>(null);

  // Squad controls
  const [provider, setProvider] = useState<ModelProvider>('Google');
  const [reasoningEffort, setReasoningEffort] = useState<number>(65);
  const [parallelAgents, setParallelAgents] = useState<number>(4);

  // Tinker Table state
  const [automationNodes, setAutomationNodes] = useState<AutomationNode[]>(INITIAL_AUTOMATION_NODES);
  const [plugins, setPlugins] = useState<PluginItem[]>(INITIAL_PLUGINS);

  // Night Watch & Secret Vault state
  const [alertChannels, setAlertChannels] = useState<AlertChannel[]>(INITIAL_ALERT_CHANNELS);
  const [credentials, setCredentials] = useState<CredentialSet[]>(INITIAL_CREDENTIALS);
  const [apiKeys, setApiKeys] = useState<ApiKeyEntry[]>(INITIAL_API_KEYS);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view') as NavSection | null;
    if (viewParam && NAV_ITEMS.some((i) => i.id === viewParam)) {
      setSection(viewParam);
    }
  }, []);

  const currentNav = NAV_ITEMS.find((i) => i.id === section) ?? NAV_ITEMS[0];
  const selectedTarget = targets.find((t) => t.id === selectedTargetId) ?? targets[0];

  const pushFeed = (agent: string, message: string, kind: FeedEntry['kind']) => {
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8);
    setFeed((prev) => [
      { id: `feed-${Date.now()}-${Math.random()}`, timestamp: ts, agent, message, kind },
      ...prev,
    ]);
  };

  const handleStartScan = (targetId: string) => {
    const target = targets.find((t) => t.id === targetId);
    const gate = canRunScan(target);
    if (!gate.allowed) {
      setBlockedBanner(gate.reason);
      pushFeed('Scope Guard', `blocked scan on ${target?.name ?? 'target'} — unsigned permission slip`, 'blocked');
      return;
    }
    if (!target) return;

    setBlockedBanner(null);
    setIsScanning(true);
    pushFeed('Recon Bot', `crawling ${target.allowedDomains[0]} … checking headers`, 'info');

    setTimeout(() => {
      pushFeed('Exploit Bot', `poking ${target.baseUrl}/api/users/42 … found something interesting`, 'interesting');
      setTargets((prev) =>
        prev.map((t) =>
          t.id === target.id
            ? { ...t, lastScanAt: 'Just now', pagesMapped: Math.max(t.pagesMapped, 14) }
            : t
        )
      );
      setIsScanning(false);
    }, 650);
  };

  const handleCreateMission = (mission: TargetMission) => {
    setSavedTargetsBackup(null);
    setTargets((prev) => [mission, ...prev]);
    setSelectedTargetId(mission.id);
    setBlockedBanner(null);
    pushFeed('Target Registrar', `created mission "${mission.name}" (needs permission slip)`, 'info');
    setSection('permission_slip');
  };

  const handleSignPermission = (targetId: string, authorizedBy: string, statement: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setTargets((prev) =>
      prev.map((t) =>
        t.id === targetId
          ? {
              ...t,
              authStatus: 'signed',
              authorizedBy,
              authStatement: statement,
              signedAt: today,
            }
          : t
      )
    );
    setBlockedBanner(null);
    const tName = targets.find((t) => t.id === targetId)?.name ?? 'mission';
    pushFeed('Scope Guard', `permission slip signed for ${tName} by ${authorizedBy}`, 'validated');
  };

  const handleRevokePermission = (targetId: string) => {
    setTargets((prev) =>
      prev.map((t) =>
        t.id === targetId
          ? { ...t, authStatus: 'revoked', monitoringPaused: true }
          : t
      )
    );
    const tName = targets.find((t) => t.id === targetId)?.name ?? 'mission';
    pushFeed('Scope Guard', `permission revoked for ${tName} — scanning locked`, 'blocked');
  };

  const handleRemapTarget = (targetId: string) => {
    const target = targets.find((t) => t.id === targetId);
    if (!canRunScan(target).allowed || !target) {
      setBlockedBanner("Scan blocked — this mission doesn't have a signed permission slip yet.");
      return;
    }
    const existingCount = endpoints.filter((e) => e.targetId === targetId).length;
    const newNode: EndpointNode = {
      id: `ep-${Date.now()}`,
      targetId,
      path: existingCount === 0 ? '/' : `/api/v2/audit-${existingCount + 1}`,
      method: existingCount === 0 ? 'GET' : 'HEAD',
      category: existingCount === 0 ? 'Page' : 'API',
      statusCode: 200,
      isNewSinceLastCrawl: true,
      params: existingCount === 0 ? [] : ['cursor'],
      parentId: existingCount === 0 ? null : endpoints.find((e) => e.targetId === targetId)?.id ?? null,
      x: existingCount === 0 ? 400 : 150 + (((existingCount - 7) * 210) % 520),
      y: existingCount === 0 ? 55 : 295,
    };
    setEndpoints((prev) => [...prev, newNode]);
    setTargets((prev) =>
      prev.map((t) =>
        t.id === targetId
          ? {
              ...t,
              pagesMapped: t.pagesMapped + 1,
              newPathsCount: t.newPathsCount + 1,
              lastScanAt: 'Just now',
            }
          : t
      )
    );
    pushFeed('Recon Bot', `mapped ${newNode.path} on ${target.name} politely via ${newNode.method}`, 'info');
  };

  const handleToggleDemoEmpty = () => {
    if (targets.length > 0) {
      setSavedTargetsBackup(targets);
      setTargets([]);
    } else if (savedTargetsBackup) {
      setTargets(savedTargetsBackup);
      setSelectedTargetId(savedTargetsBackup[0].id);
      setSavedTargetsBackup(null);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F2F5FC] text-[#161B33]">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-indigo-200/80 z-30">
        <div className="px-5 py-5 border-b border-indigo-100 flex items-center gap-3">
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-1">
            <MooMascot expression="curious" size={38} />
          </div>
          <div>
            <div className="font-display text-xl font-bold tracking-tight text-indigo-950">
              MOOSA
            </div>
            <div className="text-[11px] font-medium text-teal-700 whitespace-nowrap">
              Fun Mode · Workbench
            </div>
          </div>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setBlockedBanner(null);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-indigo-950 hover:bg-indigo-50'
                }`}
              >
                <span className={active ? 'text-teal-200' : 'text-indigo-600'}>{item.icon}</span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold leading-tight truncate">
                    {item.label}
                  </div>
                  <div
                    className={`text-[11px] truncate ${
                      active ? 'text-indigo-100' : 'text-slate-500'
                    }`}
                  >
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-indigo-100 text-xs text-slate-600">
          <div className="font-semibold text-indigo-950 truncate">
            {selectedTarget ? selectedTarget.name : 'No active target'}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 truncate">
            {selectedTarget
              ? selectedTarget.authStatus === 'signed'
                ? 'Scope Guard: Armed'
                : 'Scope Guard: Locked'
              : 'Add a mission to begin'}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-indigo-950/40 backdrop-blur-xs flex">
          <div className="w-72 bg-white h-full p-4 flex flex-col border-r border-indigo-200">
            <div className="flex items-center justify-between pb-4 border-b border-indigo-100">
              <span className="font-display text-lg font-bold text-indigo-950">MOOSA</span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-indigo-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 py-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setMobileMenuOpen(false);
                    setBlockedBanner(null);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left ${
                    section === item.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-indigo-950 hover:bg-indigo-50'
                  }`}
                >
                  {item.icon}
                  <span className="text-sm font-semibold">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-indigo-200/80 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg border border-indigo-200 text-indigo-950"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <span className="font-medium text-indigo-950">MOOSA</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-indigo-700">{currentNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSection('new_mission')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Mission</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {section === 'mission_control' && (
            <MissionControlView
              targets={targets}
              selectedTargetId={selectedTargetId}
              onSelectTarget={setSelectedTargetId}
              findings={findings}
              feed={feed}
              isScanning={isScanning}
              blockedBanner={blockedBanner}
              onNavigate={setSection}
              onStartScan={handleStartScan}
              onToggleDemoEmpty={handleToggleDemoEmpty}
              showingEmptyDemo={savedTargetsBackup !== null}
            />
          )}

          {section === 'new_mission' && (
            <NewMissionWizard
              credentials={credentials}
              onCreateMission={handleCreateMission}
              onCancel={() => setSection('mission_control')}
            />
          )}

          {section === 'permission_slip' && (
            <PermissionSlipView
              targets={targets}
              selectedTargetId={selectedTargetId}
              onSelectTarget={setSelectedTargetId}
              onSignPermission={handleSignPermission}
              onRevokePermission={handleRevokePermission}
            />
          )}

          {section === 'treasure_map' && (
            <TreasureMapView
              targets={targets}
              selectedTargetId={selectedTargetId}
              onSelectTarget={setSelectedTargetId}
              endpoints={endpoints}
              onRemapTarget={handleRemapTarget}
              onNavigateToSlip={() => setSection('permission_slip')}
            />
          )}

          {section === 'robot_squad' && (
            <RobotSquadView
              agents={INITIAL_AGENTS}
              targets={targets}
              selectedTargetId={selectedTargetId}
              onSelectTarget={setSelectedTargetId}
              provider={provider}
              onChangeProvider={setProvider}
              reasoningEffort={reasoningEffort}
              onChangeReasoningEffort={setReasoningEffort}
              parallelAgents={parallelAgents}
              onChangeParallelAgents={setParallelAgents}
              feed={feed}
              isScanning={isScanning}
              onStartScan={handleStartScan}
              blockedBanner={blockedBanner}
            />
          )}

          {section === 'bug_jar' && (
            <BugJarView
              findings={findings}
              targets={targets}
              onUpdateFindingStatus={(findingId, status: FindingStatus) =>
                setFindings((prev) =>
                  prev.map((f) => (f.id === findingId ? { ...f, status } : f))
                )
              }
              onRetestFinding={(findingId) =>
                setFindings((prev) =>
                  prev.map((f) =>
                    f.id === findingId ? { ...f, retestCount: f.retestCount + 1 } : f
                  )
                )
              }
              onNavigateToSquad={() => setSection('robot_squad')}
            />
          )}

          {section === 'tinker_table' && (
            <TinkerTableView
              proxyLogs={INITIAL_PROXY_LOGS}
              targets={targets}
              selectedTargetId={selectedTargetId}
              automationNodes={automationNodes}
              onAddAutomationNode={(node) => setAutomationNodes((prev) => [...prev, node])}
              onRemoveAutomationNode={(id) =>
                setAutomationNodes((prev) => prev.filter((n) => n.id !== id))
              }
              onClearAutomationNodes={() => setAutomationNodes([])}
              plugins={plugins}
              onTogglePlugin={(id) =>
                setPlugins((prev) =>
                  prev.map((p) => (p.id === id ? { ...p, installed: !p.installed } : p))
                )
              }
            />
          )}

          {section === 'report_card' && <ReportCardView findings={findings} />}

          {section === 'night_watch' && (
            <NightWatchView
              targets={targets}
              selectedTargetId={selectedTargetId}
              onSelectTarget={setSelectedTargetId}
              onUpdateSchedule={(targetId, schedule: WatchSchedule) =>
                setTargets((prev) =>
                  prev.map((t) => (t.id === targetId ? { ...t, schedule } : t))
                )
              }
              onTogglePause={(targetId) =>
                setTargets((prev) =>
                  prev.map((t) =>
                    t.id === targetId
                      ? { ...t, monitoringPaused: !t.monitoringPaused }
                      : t
                  )
                )
              }
              alertChannels={alertChannels}
              onToggleAlertChannel={(id) =>
                setAlertChannels((prev) =>
                  prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
                )
              }
              onInspectDrift={() => setSection('treasure_map')}
            />
          )}

          {section === 'secret_vault' && (
            <SecretVaultView
              credentials={credentials}
              onAddCredential={(cred) => setCredentials((prev) => [cred, ...prev])}
              onDeleteCredential={(id) =>
                setCredentials((prev) => prev.filter((c) => c.id !== id))
              }
              onRefreshSessions={() =>
                setCredentials((prev) =>
                  prev.map((c) => ({ ...c, updatedAt: 'Refreshed just now' }))
                )
              }
              apiKeys={apiKeys}
              onMintApiKey={(name) =>
                setApiKeys((prev) => [
                  {
                    id: `key-${Date.now()}`,
                    name,
                    maskedKey: `moosa_live_${Math.random().toString(16).slice(2, 6)}••••••••${Math.random()
                      .toString(16)
                      .slice(2, 6)}`,
                    createdAt: new Date().toISOString().slice(0, 10),
                  },
                  ...prev,
                ])
              }
              onRevokeApiKey={(id) =>
                setApiKeys((prev) => prev.filter((k) => k.id !== id))
              }
            />
          )}
        </main>
      </div>
    </div>
  );
}
