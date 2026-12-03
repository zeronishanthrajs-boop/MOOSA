import React, { useMemo, useState } from 'react';
import { Microscope, Search } from 'lucide-react';
import { Finding, FindingStatus, Severity, TargetMission } from '../types/moosa';
import { filterFindings } from '../utils/moosaLogic';
import { MooMascot } from './MooMascot';
import { ProofBundleModal } from './ProofBundleModal';
import { SeverityBadge } from './StatusBadges';

interface BugJarViewProps {
  findings: Finding[];
  targets: TargetMission[];
  onUpdateFindingStatus: (findingId: string, status: FindingStatus) => void;
  onRetestFinding: (findingId: string) => void;
  onNavigateToSquad: () => void;
}

const COLUMNS: Array<{ status: FindingStatus; label: string; helper: string }> = [
  { status: 'New', label: 'New', helper: 'Awaiting replay confirmation' },
  { status: 'Validated', label: 'Validated', helper: 'Reproduced in sealed sandbox' },
  { status: 'Fixed', label: 'Fixed', helper: 'Patched by engineering' },
  { status: 'Regression-Locked', label: 'Regression-Locked', helper: 'Guarded by automated check' },
];

export const BugJarView: React.FC<BugJarViewProps> = ({
  findings,
  targets,
  onUpdateFindingStatus,
  onRetestFinding,
  onNavigateToSquad,
}) => {
  const [severityFilter, setSeverityFilter] = useState<Severity | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<FindingStatus | 'All'>('All');
  const [targetFilter, setTargetFilter] = useState<string>('All');
  const [owaspFilter, setOwaspFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [activeFindingId, setActiveFindingId] = useState<string | null>(null);

  const owaspOptions = useMemo(() => {
    const set = new Set(findings.map((f) => f.owaspTag));
    return Array.from(set);
  }, [findings]);

  const filtered = useMemo(
    () =>
      filterFindings(findings, {
        severity: severityFilter,
        status: statusFilter,
        targetId: targetFilter,
        owasp: owaspFilter,
        search,
      }),
    [findings, severityFilter, statusFilter, targetFilter, owaspFilter, search]
  );

  const activeFinding = findings.find((f) => f.id === activeFindingId) ?? null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <MooMascot
            expression={
              findings.some((f) => f.severity === 'Critical' && f.status !== 'Fixed')
                ? 'alarmed'
                : 'proud'
            }
            size={64}
            className="shrink-0"
          />
          <div>
            <h1 className="font-display text-2xl font-bold text-indigo-950">
              The Bug Jar — everything we caught
            </h1>
            <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
              {findings.length} total findings · Severity colors follow industry standards and are never decorated away.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigateToSquad}
          className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Let&apos;s Snoop! (Run Scan)
        </button>
      </section>

      {/* Filter Bar */}
      <div className="bg-white border border-indigo-200/80 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search findings"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter title or URL…"
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-indigo-200 text-xs text-indigo-950"
          />
        </div>

        <select
          aria-label="Filter by severity"
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value as Severity | 'All')}
          className="px-3 py-2 rounded-xl border border-indigo-200 text-xs font-medium text-indigo-950 bg-white"
        >
          <option value="All">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
          <option value="Info">Info</option>
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as FindingStatus | 'All')}
          className="px-3 py-2 rounded-xl border border-indigo-200 text-xs font-medium text-indigo-950 bg-white"
        >
          <option value="All">All Statuses</option>
          <option value="New">New</option>
          <option value="Validated">Validated</option>
          <option value="Fixed">Fixed</option>
          <option value="Regression-Locked">Regression-Locked</option>
        </select>

        <select
          aria-label="Filter by target"
          value={targetFilter}
          onChange={(e) => setTargetFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-indigo-200 text-xs font-medium text-indigo-950 bg-white"
        >
          <option value="All">All Targets</option>
          {targets.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by OWASP category"
          value={owaspFilter}
          onChange={(e) => setOwaspFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-indigo-200 text-xs font-medium text-indigo-950 bg-white"
        >
          <option value="All">All OWASP Tags</option>
          {owaspOptions.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
      </div>

      {/* Empty State vs Kanban Columns */}
      {filtered.length === 0 ? (
        <section className="bg-white border border-indigo-200/80 rounded-2xl p-10 text-center space-y-3">
          <MooMascot expression="mischievous" size={84} className="mx-auto" />
          <h2 className="font-display text-lg font-bold text-indigo-950">
            Jar&apos;s empty!
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Jar&apos;s empty! Either your app is spotless or Moo hasn&apos;t looked yet. Run a scan to find out which.
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
          {COLUMNS.map((col) => {
            const colFindings = filtered.filter((f) => f.status === col.status);
            return (
              <section
                key={col.status}
                className="bg-indigo-50/50 border border-indigo-200/70 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-indigo-200/60">
                  <div>
                    <h2 className="font-display font-bold text-sm text-indigo-950">
                      {col.label}
                    </h2>
                    <p className="text-[11px] text-slate-500">{col.helper}</p>
                  </div>
                  <span className="font-mono text-xs font-bold text-indigo-900 tabular-nums">
                    {colFindings.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {colFindings.map((finding) => (
                    <article
                      key={finding.id}
                      className="bg-white border border-indigo-200/80 rounded-xl p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <SeverityBadge severity={finding.severity} />
                        <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                          Re-tested {finding.retestCount}x
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-sm text-indigo-950 leading-snug">
                        {finding.title}
                      </h3>

                      <div className="text-xs font-mono text-slate-500 break-all">
                        {finding.affectedUrl}
                      </div>

                      <div className="text-xs text-slate-600">
                        {finding.owaspTag}
                      </div>

                      <div className="pt-2 border-t border-indigo-100 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveFindingId(finding.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                        >
                          <Microscope className="w-3.5 h-3.5" />
                          <span>Peek at proof</span>
                        </button>

                        {finding.status === 'New' && (
                          <button
                            type="button"
                            onClick={() => onUpdateFindingStatus(finding.id, 'Validated')}
                            className="text-xs font-semibold text-teal-700 hover:text-teal-900 whitespace-nowrap cursor-pointer"
                          >
                            Validate
                          </button>
                        )}
                      </div>
                    </article>
                  ))}

                  {colFindings.length === 0 && (
                    <div className="text-xs text-slate-400 text-center py-6">
                      No findings in {col.label}
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {activeFinding && (
        <ProofBundleModal
          finding={activeFinding}
          onClose={() => setActiveFindingId(null)}
          onUpdateStatus={onUpdateFindingStatus}
          onRetest={onRetestFinding}
        />
      )}
    </div>
  );
};
