import React from 'react';
import {
  ArrowRight,
  Compass,
  FileCheck2,
  Plus,
  Search,
  ShieldAlert,
  Terminal,
} from 'lucide-react';
import { FeedEntry, Finding, NavSection, TargetMission } from '../types/moosa';
import { MooMascot } from './MooMascot';
import { AuthStatusBadge } from './StatusBadges';

interface MissionControlViewProps {
  targets: TargetMission[];
  selectedTargetId: string;
  onSelectTarget: (id: string) => void;
  findings: Finding[];
  feed: FeedEntry[];
  isScanning: boolean;
  blockedBanner: string | null;
  onNavigate: (section: NavSection) => void;
  onStartScan: (targetId: string) => void;
  onToggleDemoEmpty: () => void;
  showingEmptyDemo: boolean;
}

export const MissionControlView: React.FC<MissionControlViewProps> = ({
  targets,
  selectedTargetId,
  onSelectTarget,
  findings,
  feed,
  isScanning,
  blockedBanner,
  onNavigate,
  onStartScan,
  onToggleDemoEmpty,
  showingEmptyDemo,
}) => {
  const newCount = findings.filter((f) => f.status === 'New').length;
  const validatedCount = findings.filter((f) => f.status === 'Validated').length;
  const fixedCount = findings.filter(
    (f) => f.status === 'Fixed' || f.status === 'Regression-Locked'
  ).length;
  const totalOpen = newCount + validatedCount;
  const fillPercent = Math.min(90, Math.max(12, findings.length * 14));
  const hasCritical = findings.some(
    (f) => f.severity === 'Critical' && (f.status === 'New' || f.status === 'Validated')
  );

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex items-start sm:items-center gap-5">
          <div className="shrink-0 bg-indigo-50 border border-indigo-100 rounded-2xl p-2">
            <MooMascot expression={hasCritical ? 'alarmed' : 'curious'} size={76} />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-indigo-950 text-balance">
              Welcome back, Agent!
            </h1>
            <p className="text-slate-600 text-sm sm:text-base max-w-2xl">
              Here&apos;s what your gadgets found while you were away.{' '}
              {hasCritical
                ? 'One critical finding is waiting in the Bug Jar for review.'
                : 'All active targets are inside your signed scope.'}
            </p>
          </div>
        </div>

        {/* Quick actions row */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('new_mission')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Mission</span>
          </button>
          <button
            type="button"
            onClick={() => onStartScan(selectedTargetId)}
            disabled={isScanning || targets.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>{isScanning ? 'Snooping… (Scanning)' : "Let's Snoop! (Run a Scan)"}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('report_card')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-indigo-50 text-indigo-900 border border-indigo-200 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileCheck2 className="w-4 h-4 text-indigo-600" />
            <span>View Report Card</span>
          </button>
        </div>
      </section>

      {blockedBanner && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-300 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 text-rose-900 text-sm font-medium">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{blockedBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('permission_slip')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open Permission Slip</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Empty State vs Populated Workspace */}
      {targets.length === 0 ? (
        <section className="bg-white border border-indigo-200/80 rounded-2xl p-10 text-center flex flex-col items-center justify-center gap-4">
          <div className="relative bg-indigo-50 border border-indigo-100 rounded-2xl p-5">
            <MooMascot expression="curious" size={112} />
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-700">
              <Compass className="w-4 h-4" />
              <span>Blank scope map</span>
            </div>
          </div>
          <h2 className="font-display text-xl font-bold text-indigo-950">
            No missions yet!
          </h2>
          <p className="text-slate-600 text-sm max-w-md">
            Click &apos;New Mission&apos; to point me at something — that you&apos;re allowed to poke.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('new_mission')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Mission (Register Target)</span>
            </button>
            {showingEmptyDemo && (
              <button
                type="button"
                onClick={onToggleDemoEmpty}
                className="px-4 py-2.5 rounded-xl border border-indigo-200 text-indigo-900 hover:bg-indigo-50 text-sm font-medium whitespace-nowrap cursor-pointer"
              >
                Restore Sample Targets
              </button>
            )}
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Targets at a glance */}
          <section className="xl:col-span-7 bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-indigo-950">
                  Targets at a glance
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select a target to inspect its permission slip, sitemap, or launch a scan.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleDemoEmpty}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Preview Empty State
              </button>
            </div>

            <div className="divide-y divide-indigo-100 border-t border-indigo-100">
              {targets.map((target) => {
                const isSelected = target.id === selectedTargetId;
                return (
                  <div
                    key={target.id}
                    className={`py-4 px-3 -mx-3 rounded-xl transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onSelectTarget(target.id)}
                          className="font-display font-bold text-base text-indigo-950 hover:text-indigo-700 text-left cursor-pointer"
                        >
                          {target.name}
                        </button>
                        <AuthStatusBadge status={target.authStatus} />
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                        <span className="truncate max-w-xs">{target.baseUrl}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {target.lastScanAt ? `Last scan ${target.lastScanAt}` : 'Never scanned'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{target.pagesMapped} pages mapped</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {target.authStatus !== 'signed' ? (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectTarget(target.id);
                            onNavigate('permission_slip');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                        >
                          Sign Slip
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectTarget(target.id);
                            onNavigate('treasure_map');
                          }}
                          className="px-3 py-1.5 rounded-lg border border-indigo-200 hover:bg-white text-indigo-900 text-xs font-semibold whitespace-nowrap cursor-pointer"
                        >
                          Treasure Map
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTarget(target.id);
                          onStartScan(target.id);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                      >
                        Scan
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right column: Bug Jar snapshot + Live Run Feed */}
          <div className="xl:col-span-5 space-y-6">
            {/* Bug Jar Snapshot */}
            <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-indigo-950">
                    Bug Jar snapshot
                  </h2>
                  <p className="text-xs text-slate-500">
                    Sandboxed findings grouped by verification state
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('bug_jar')}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <span>Open Jar</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-6">
                {/* Custom SVG Jar with live fill level */}
                <div className="shrink-0" aria-label={`Bug Jar filled ${fillPercent}%`}>
                  <svg width="78" height="92" viewBox="0 0 78 92" fill="none">
                    <rect
                      x="21"
                      y="6"
                      width="36"
                      height="10"
                      rx="3"
                      fill="#4338CA"
                      stroke="#312E81"
                      strokeWidth="2"
                    />
                    <rect
                      x="14"
                      y="18"
                      width="50"
                      height="68"
                      rx="14"
                      fill="#F8FAFC"
                      stroke="#312E81"
                      strokeWidth="2.5"
                    />
                    <clipPath id="jarFillClip">
                      <rect x="17" y="21" width="44" height="62" rx="11" />
                    </clipPath>
                    <g clipPath="url(#jarFillClip)">
                      <rect
                        x="17"
                        y={83 - (62 * fillPercent) / 100}
                        width="44"
                        height={(62 * fillPercent) / 100}
                        fill="#CCFBF1"
                      />
                      <circle cx="31" cy="64" r="4" fill="#DC2626" />
                      <circle cx="48" cy="56" r="3.5" fill="#EA580C" />
                      <circle cx="40" cy="72" r="3" fill="#CA8A04" />
                    </g>
                    <text
                      x="39"
                      y="44"
                      textAnchor="middle"
                      fill="#1E1B4B"
                      fontSize="16"
                      fontWeight="700"
                      className="tabular-nums"
                    >
                      {totalOpen}
                    </text>
                    <text
                      x="39"
                      y="56"
                      textAnchor="middle"
                      fill="#475569"
                      fontSize="9"
                      fontWeight="600"
                    >
                      OPEN
                    </text>
                  </svg>
                </div>

                <dl className="grid grid-cols-3 gap-3 flex-1">
                  <div className="border border-indigo-100 rounded-xl p-3 bg-indigo-50/40">
                    <dt className="text-xs text-slate-600">New</dt>
                    <dd className="font-display text-xl font-bold text-indigo-950 tabular-nums mt-0.5">
                      {newCount}
                    </dd>
                  </div>
                  <div className="border border-indigo-100 rounded-xl p-3 bg-indigo-50/40">
                    <dt className="text-xs text-slate-600">Validated</dt>
                    <dd className="font-display text-xl font-bold text-indigo-950 tabular-nums mt-0.5">
                      {validatedCount}
                    </dd>
                  </div>
                  <div className="border border-teal-200 rounded-xl p-3 bg-teal-50/60">
                    <dt className="text-xs text-teal-800">Fixed</dt>
                    <dd className="font-display text-xl font-bold text-teal-900 tabular-nums mt-0.5">
                      {fixedCount}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>

            {/* Live Run Feed */}
            <section className="bg-slate-900 text-slate-100 rounded-2xl p-5 space-y-3 border border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-teal-400" />
                  <h2 className="font-display text-sm font-bold text-white">
                    Live Run Feed
                  </h2>
                </div>
                <span className="text-xs font-mono text-teal-300 tabular-nums">
                  {isScanning ? 'ACTIVE RUN' : 'STANDBY'}
                </span>
              </div>

              <ul className="space-y-2 text-xs font-mono max-h-52 overflow-y-auto pr-1">
                {feed.slice(0, 6).map((item) => (
                  <li key={item.id} className="leading-relaxed text-slate-300">
                    <span className="text-slate-500 tabular-nums mr-2">{item.timestamp}</span>
                    <span className="text-teal-300 font-semibold mr-1.5">[{item.agent}]</span>
                    <span
                      className={
                        item.kind === 'blocked'
                          ? 'text-rose-300'
                          : item.kind === 'validated'
                          ? 'text-amber-300'
                          : 'text-slate-200'
                      }
                    >
                      {item.message}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
