import React, { useMemo, useState } from 'react';
import { Award, Check, Copy, Download, X } from 'lucide-react';
import { Finding } from '../types/moosa';
import { computeReportSummary } from '../utils/moosaLogic';
import { MooMascot } from './MooMascot';
import { SeverityBadge } from './StatusBadges';

interface ReportCardViewProps {
  findings: Finding[];
}

const FRAMEWORKS = [
  'All',
  'OWASP Top 10',
  'API Top 10',
  'SOC 2',
  'ISO 27001',
  'PCI-DSS',
  'HIPAA',
  'GDPR',
];

export const ReportCardView: React.FC<ReportCardViewProps> = ({ findings }) => {
  const [mode, setMode] = useState<'boss' | 'nerds'>('boss');
  const [selectedFramework, setSelectedFramework] = useState<string>('All');
  const [showCertModal, setShowCertModal] = useState(false);
  const [certCopied, setCertCopied] = useState(false);

  const filteredFindings = useMemo(() => {
    if (selectedFramework === 'All') return findings;
    return findings.filter((f) => f.complianceTags.includes(selectedFramework));
  }, [findings, selectedFramework]);

  const summary = useMemo(
    () => computeReportSummary(filteredFindings),
    [filteredFindings]
  );

  const handleExportReport = () => {
    const lines = [
      `# MOOSA Report Card (${mode === 'boss' ? 'Executive Summary' : 'Technical Detail'})`,
      `Grade: ${summary.grade} (${summary.riskLabel})`,
      `Framework Filter: ${selectedFramework}`,
      `Open Critical: ${summary.openCritical} | High: ${summary.openHigh} | Medium: ${summary.openMedium} | Low: ${summary.openLow}`,
      `Fixed / Locked: ${summary.fixedCount}`,
      '',
      ...filteredFindings.map(
        (f) =>
          `## [${f.severity}] ${f.title}\n- Status: ${f.status}\n- URL: ${f.affectedUrl}\n- Pointer: ${f.filePointer}\n- Summary: ${f.executiveSummary}\n- Remediation: ${f.remediation}\n`
      ),
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moosa-report-card-${mode}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const certUrl = 'https://verify.moosa.security/badge/acme-staging-2026-12';

  const bars = [
    { label: 'Critical', count: summary.openCritical, color: 'bg-red-600' },
    { label: 'High', count: summary.openHigh, color: 'bg-orange-500' },
    { label: 'Medium', count: summary.openMedium, color: 'bg-yellow-500' },
    { label: 'Low', count: summary.openLow, color: 'bg-blue-600' },
    { label: 'Info', count: summary.openInfo, color: 'bg-slate-500' },
  ];
  const maxBar = Math.max(1, ...bars.map((b) => b.count));

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <MooMascot expression="proud" size={64} className="shrink-0" />
          <div>
            <h1 className="font-display text-2xl font-bold text-indigo-950">
              Time for a report card
            </h1>
            <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
              Current grade: {summary.grade} · {summary.fixedCount} fixed or regression-locked
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Two report modes */}
          <div className="flex items-center gap-1 p-1 bg-indigo-50 border border-indigo-200 rounded-xl">
            <button
              type="button"
              onClick={() => setMode('boss')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                mode === 'boss'
                  ? 'bg-indigo-600 text-white'
                  : 'text-indigo-950 hover:bg-white/70'
              }`}
            >
              For the Boss (Executive)
            </button>
            <button
              type="button"
              onClick={() => setMode('nerds')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                mode === 'nerds'
                  ? 'bg-indigo-600 text-white'
                  : 'text-indigo-950 hover:bg-white/70'
              }`}
            >
              For the Nerds (Technical)
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Spill the Beans (Export Report)</span>
          </button>
        </div>
      </section>

      {/* Framework Mapper */}
      <section className="bg-white border border-indigo-200/80 rounded-2xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-indigo-950">
            Framework Mapper
          </h2>
          <span className="text-xs text-slate-500">
            Tag it so compliance stops asking questions.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {FRAMEWORKS.map((fw) => (
            <button
              key={fw}
              type="button"
              onClick={() => setSelectedFramework(fw)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                selectedFramework === fw
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-indigo-50/40 text-indigo-950 border-indigo-200 hover:bg-indigo-50'
              }`}
            >
              {fw}
            </button>
          ))}
        </div>
      </section>

      {/* Executive Mode vs Technical Mode */}
      {mode === 'boss' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Plain-Language Executive Summary
            </h2>
            <div className="flex items-center gap-5 py-2">
              <div className="w-20 h-20 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center font-display text-3xl font-bold text-indigo-950 tabular-nums shrink-0">
                {summary.grade}
              </div>
              <div className="space-y-1">
                <div className="text-sm font-bold text-indigo-950">
                  Overall Posture: {summary.riskLabel}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {summary.openCritical > 0
                    ? `There is ${summary.openCritical} open critical issue requiring immediate tenant-check remediation before production rollout.`
                    : 'No open critical vulnerabilities remain in the selected compliance scope.'}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-indigo-100 flex items-center justify-between text-xs text-slate-600 tabular-nums">
              <span>Total Reviewed: {summary.totalCount}</span>
              <span>Resolved &amp; Locked: {summary.fixedCount}</span>
            </div>
          </section>

          <section className="lg:col-span-7 bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Open Findings by Severity
            </h2>
            <div className="space-y-3 pt-1">
              {bars.map((bar) => (
                <div key={bar.label} className="grid grid-cols-12 items-center gap-3">
                  <span className="col-span-2 text-xs font-semibold text-slate-700">
                    {bar.label}
                  </span>
                  <div className="col-span-9 h-4 bg-slate-100 rounded-md overflow-hidden">
                    <div
                      className={`h-full ${bar.color} rounded-md transition-all`}
                      style={{ width: `${(bar.count / maxBar) * 100}%` }}
                    />
                  </div>
                  <span className="col-span-1 text-xs font-mono font-bold text-right tabular-nums text-indigo-950">
                    {bar.count}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <section className="bg-white border border-indigo-200/80 rounded-2xl divide-y divide-indigo-100">
          {filteredFindings.map((f) => (
            <article key={f.id} className="p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <SeverityBadge severity={f.severity} />
                  <h3 className="font-display font-bold text-base text-indigo-950">
                    {f.title}
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-500">{f.filePointer}</span>
              </div>

              <div className="text-xs font-mono text-indigo-800 break-all">{f.affectedUrl}</div>
              <p className="text-sm text-slate-700">{f.executiveSummary}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3.5">
                  <div className="text-xs font-bold text-indigo-950 mb-1">Remediation Steps</div>
                  <p className="text-xs text-slate-700 leading-relaxed">{f.remediation}</p>
                </div>
                <div className="bg-slate-900 rounded-xl p-3.5">
                  <div className="text-xs font-semibold text-teal-300 mb-1">Attached PoC</div>
                  <code className="text-[11px] font-mono text-slate-200 break-all">
                    {f.proofBundle.pocScript}
                  </code>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Verifiable Certificate */}
      <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-teal-50 border border-teal-200 text-teal-700 shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-indigo-950">
              Verifiable Certificate
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Proof you let Moo in and lived to tell about it.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowCertModal(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Get a shareable &apos;We Got Tested!&apos; badge
        </button>
      </section>

      {showCertModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          className="fixed inset-0 z-50 bg-indigo-950/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-indigo-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <h3 id="cert-modal-title" className="font-display text-lg font-bold text-indigo-950">
                We Got Tested! Certificate
              </h3>
              <button
                type="button"
                aria-label="Close certificate preview"
                onClick={() => setShowCertModal(false)}
                className="text-slate-400 hover:text-indigo-950 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-indigo-950 text-white rounded-2xl p-5 flex items-center gap-4">
              <MooMascot expression="proud" size={56} className="shrink-0" />
              <div>
                <div className="text-xs text-teal-300 font-semibold">VERIFIED BY MOOSA</div>
                <div className="font-display text-lg font-bold">We Got Tested!</div>
                <div className="text-xs text-indigo-200 mt-0.5 tabular-nums">
                  Grade {summary.grade} · {summary.fixedCount} findings resolved
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                aria-label="Shareable certificate link"
                value={certUrl}
                className="flex-1 px-3 py-2 rounded-xl border border-indigo-200 text-xs font-mono text-indigo-950 bg-slate-50"
              />
              <button
                type="button"
                onClick={() => {
                  if (navigator.clipboard) navigator.clipboard.writeText(certUrl).catch(() => {});
                  setCertCopied(true);
                  setTimeout(() => setCertCopied(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold cursor-pointer"
              >
                {certCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{certCopied ? 'Copied' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
