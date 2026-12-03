import React, { useEffect, useState } from 'react';
import { AlertOctagon, CheckCircle2, FileSignature, ShieldOff } from 'lucide-react';
import { TargetMission } from '../types/moosa';
import { validatePermissionSlip } from '../utils/moosaLogic';
import { MooMascot } from './MooMascot';
import { AuthStatusBadge } from './StatusBadges';

interface PermissionSlipViewProps {
  targets: TargetMission[];
  selectedTargetId: string;
  onSelectTarget: (id: string) => void;
  onSignPermission: (targetId: string, authorizedBy: string, statement: string) => void;
  onRevokePermission: (targetId: string) => void;
}

export const PermissionSlipView: React.FC<PermissionSlipViewProps> = ({
  targets,
  selectedTargetId,
  onSelectTarget,
  onSignPermission,
  onRevokePermission,
}) => {
  const target = targets.find((t) => t.id === selectedTargetId) ?? targets[0];
  const [authorizedBy, setAuthorizedBy] = useState(target?.authorizedBy ?? '');
  const [statement, setStatement] = useState(target?.authStatement ?? '');
  const [error, setError] = useState<string | null>(null);
  const [showRevokeModal, setShowRevokeModal] = useState(false);

  useEffect(() => {
    if (target) {
      setAuthorizedBy(target.authorizedBy);
      setStatement(target.authStatement);
      setError(null);
    }
  }, [target?.id, target?.authorizedBy, target?.authStatement]);

  if (!target) {
    return (
      <div className="bg-white border border-indigo-200 rounded-2xl p-8 text-center text-sm text-slate-600">
        Create a mission first to sign a permission slip.
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validatePermissionSlip(authorizedBy, statement);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onSignPermission(target.id, authorizedBy.trim(), statement.trim());
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header card */}
      <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center gap-5">
        <MooMascot
          expression={target.authStatus === 'signed' ? 'proud' : 'alarmed'}
          size={72}
          className="shrink-0"
        />
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-indigo-950">
              No permission slip, no field trip.
            </h1>
            <AuthStatusBadge status={target.authStatus} />
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Before Moo so much as sniffs a single HTTP header, somebody with the authority to say
            yes has to say so, right here, in writing. This isn&apos;t us being dramatic —
            unauthorized testing is a real crime, and Moo doesn&apos;t do crimes.
          </p>
        </div>
      </section>

      {/* Target selector tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {targets.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelectTarget(t.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              t.id === target.id
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-indigo-950 border-indigo-200 hover:bg-indigo-50'
            }`}
          >
            <span>{t.name}</span>
            <span className="opacity-75">
              ({t.authStatus === 'signed' ? 'Signed' : t.authStatus === 'revoked' ? 'Revoked' : 'Needs Signature'})
            </span>
          </button>
        ))}
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-indigo-100">
          <div>
            <h2 className="font-display text-lg font-bold text-indigo-950">{target.name}</h2>
            <p className="text-xs font-mono text-slate-500">
              Scope: {target.allowedDomains.join(', ')}
            </p>
          </div>
          {target.signedAt && (
            <span className="text-xs text-teal-800 font-medium tabular-nums">
              Signed on {target.signedAt}
            </span>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="bg-rose-50 border border-rose-300 text-rose-800 rounded-xl px-4 py-3 text-sm font-medium"
          >
            {error}
          </div>
        )}

        <div>
          <label htmlFor="authorized-by" className="block text-sm font-semibold text-indigo-950 mb-1.5">
            Authorized by (name)
          </label>
          <input
            id="authorized-by"
            type="text"
            value={authorizedBy}
            onChange={(e) => setAuthorizedBy(e.target.value)}
            placeholder="e.g. Jordan Patel, Head of Infrastructure"
            className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-200 text-sm text-indigo-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label htmlFor="auth-statement" className="block text-sm font-semibold text-indigo-950 mb-1.5">
            Written authorization statement
          </label>
          <textarea
            id="auth-statement"
            rows={4}
            value={statement}
            onChange={(e) => setStatement(e.target.value)}
            placeholder="Paste your approval, contract clause, or written scope statement here..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-200 text-sm text-indigo-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            <FileSignature className="w-4 h-4" />
            <span>Sign &amp; Unlock Scanning</span>
          </button>

          {target.authStatus === 'signed' && (
            <button
              type="button"
              onClick={() => setShowRevokeModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              <ShieldOff className="w-4 h-4" />
              <span>Revoke Permission</span>
            </button>
          )}
        </div>
      </form>

      {/* Confirm Revoke Modal */}
      {showRevokeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="revoke-title"
          className="fixed inset-0 z-50 bg-indigo-950/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-indigo-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start gap-3">
              <AlertOctagon className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h3 id="revoke-title" className="font-display text-lg font-bold text-indigo-950">
                  Revoke Permission?
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Are you sure? Moo will stop everything mid-sentence and lock scanning for{' '}
                  <span className="font-semibold text-indigo-950">{target.name}</span>.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowRevokeModal(false)}
                className="px-4 py-2 rounded-xl border border-indigo-200 text-indigo-900 hover:bg-indigo-50 text-sm font-semibold cursor-pointer"
              >
                Keep Signed
              </button>
              <button
                type="button"
                onClick={() => {
                  onRevokePermission(target.id);
                  setShowRevokeModal(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Yes, Revoke Now</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
