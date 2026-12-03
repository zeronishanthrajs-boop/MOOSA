import React, { useState } from 'react';
import {
  Camera,
  Check,
  Code2,
  Copy,
  FileText,
  Play,
  RefreshCw,
  X,
} from 'lucide-react';
import { Finding, FindingStatus } from '../types/moosa';
import { MooMascot } from './MooMascot';
import { SeverityBadge } from './StatusBadges';

interface ProofBundleModalProps {
  finding: Finding;
  onClose: () => void;
  onUpdateStatus: (findingId: string, status: FindingStatus) => void;
  onRetest: (findingId: string) => void;
}

type ProofTab = 'screenshots' | 'logs' | 'trace' | 'poc';

export const ProofBundleModal: React.FC<ProofBundleModalProps> = ({
  finding,
  onClose,
  onUpdateStatus,
  onRetest,
}) => {
  const [activeTab, setActiveTab] = useState<ProofTab>('screenshots');
  const [copied, setCopied] = useState(false);

  const handleCopyPoc = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(finding.proofBundle.pocScript).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="proof-modal-title"
      className="fixed inset-0 z-50 bg-indigo-950/45 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-indigo-200 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Top bar */}
        <div className="px-6 py-4 border-b border-indigo-100 flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <SeverityBadge severity={finding.severity} />
              <span className="text-xs font-mono text-slate-500">
                {finding.owaspTag} · Re-tested {finding.retestCount}x · confirmed live
              </span>
            </div>
            <h2 id="proof-modal-title" className="font-display text-lg font-bold text-indigo-950">
              {finding.title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close proof bundle"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-indigo-50 text-slate-500 hover:text-indigo-950 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Prove It header */}
          <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <MooMascot
                expression={finding.severity === 'Critical' ? 'alarmed' : 'proud'}
                size={52}
                className="shrink-0"
              />
              <div>
                <div className="font-display text-sm font-bold text-indigo-950">
                  We don&apos;t just say it — we show it.
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Every candidate finding gets replayed in a sealed-off sandbox before it&apos;s allowed anywhere near your Bug Jar. If it doesn&apos;t reproduce, it doesn&apos;t count.
                </p>
              </div>
            </div>
          </div>

          {/* False-positive filter notice */}
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700">
            <MooMascot expression="apologetic" size={30} className="shrink-0" />
            <span>12 maybes swept away this run — they didn&apos;t hold up.</span>
          </div>

          {/* Tabbed Proof Bundle */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-indigo-50/60 border border-indigo-100 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('screenshots')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === 'screenshots'
                  ? 'bg-white text-indigo-950 shadow-xs'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Screenshots</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('logs')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === 'logs'
                  ? 'bg-white text-indigo-950 shadow-xs'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Request/response log</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('trace')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === 'trace'
                  ? 'bg-white text-indigo-950 shadow-xs'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>Execution trace</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('poc')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === 'poc'
                  ? 'bg-white text-indigo-950 shadow-xs'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Working PoC script</span>
            </button>
          </div>

          {activeTab === 'screenshots' && (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-slate-800 px-4 py-2 flex items-center justify-between text-xs text-slate-300 font-mono">
                <span>Sandbox Capture — Isolated Browser &amp; Network Tap</span>
                <span>{finding.proofBundle.sandboxEndpoint}</span>
              </div>
              <div className="bg-slate-950 p-5 text-xs font-mono text-slate-200 space-y-3">
                <div className="text-slate-400">
                  Summary: <span className="text-white">{finding.proofBundle.screenshotSummary}</span>
                </div>
                <div className="border border-slate-800 rounded-lg p-3 bg-slate-900">
                  <div className="text-teal-300 mb-1">Payload Dispatched:</div>
                  <div className="text-slate-100 break-all">{finding.proofBundle.sandboxPayload}</div>
                </div>
                <div className="border border-slate-800 rounded-lg p-3 bg-slate-900">
                  <div className="text-amber-300 mb-1">Observed Sandbox Output:</div>
                  <div className="text-slate-100 break-all">{finding.proofBundle.sandboxResult}</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-semibold text-indigo-950 mb-1.5">HTTP Request</div>
                <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                  {finding.proofBundle.requestLog}
                </pre>
              </div>
              <div>
                <div className="text-xs font-semibold text-indigo-950 mb-1.5">HTTP Response</div>
                <pre className="bg-slate-900 text-teal-200 rounded-xl p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                  {finding.proofBundle.responseLog}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'trace' && (
            <ol className="space-y-2 border border-indigo-100 rounded-xl p-4 bg-indigo-50/30">
              {finding.proofBundle.executionTrace.map((step, i) => (
                <li key={i} className="text-xs font-mono text-indigo-950 flex gap-3">
                  <span className="text-indigo-500 font-bold tabular-nums">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          )}

          {activeTab === 'poc' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-indigo-950">
                  Reproducible Sandbox Command
                </span>
                <button
                  type="button"
                  onClick={handleCopyPoc}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Steal this PoC (Copy)'}</span>
                </button>
              </div>
              <pre className="bg-slate-900 text-teal-200 rounded-xl p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                {finding.proofBundle.pocScript}
              </pre>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-indigo-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="finding-status-select" className="text-xs font-semibold text-slate-600">
              Status:
            </label>
            <select
              id="finding-status-select"
              value={finding.status}
              onChange={(e) => onUpdateStatus(finding.id, e.target.value as FindingStatus)}
              className="px-3 py-1.5 rounded-lg border border-indigo-200 bg-white text-xs font-semibold text-indigo-950"
            >
              <option value="New">New</option>
              <option value="Validated">Validated</option>
              <option value="Fixed">Fixed</option>
              <option value="Regression-Locked">Regression-Locked</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onRetest(finding.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-900 text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Re-test in Sandbox</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
