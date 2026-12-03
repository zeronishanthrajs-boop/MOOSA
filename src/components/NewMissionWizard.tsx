import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  HelpCircle,
  KeyRound,
  Rocket,
} from 'lucide-react';
import { CredentialSet, TargetMission } from '../types/moosa';
import { parseAllowedDomains, validateNewMissionStep1 } from '../utils/moosaLogic';
import { MooMascot } from './MooMascot';

interface NewMissionWizardProps {
  credentials: CredentialSet[];
  onCreateMission: (mission: TargetMission) => void;
  onCancel: () => void;
}

export const NewMissionWizard: React.FC<NewMissionWizardProps> = ({
  credentials,
  onCreateMission,
  onCancel,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [name, setName] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [domainsInput, setDomainsInput] = useState('');
  const [credentialSetId, setCredentialSetId] = useState<string>('');
  const [loginFlowRecorded, setLoginFlowRecorded] = useState(false);
  const [showDomainTip, setShowDomainTip] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedDomains = parseAllowedDomains(domainsInput);

  const handleNext = () => {
    setError(null);
    if (step === 1) {
      const err = validateNewMissionStep1(name, baseUrl);
      if (err) {
        setError(err);
        return;
      }
      if (!domainsInput.trim()) {
        try {
          const host = new URL(baseUrl.trim()).hostname;
          setDomainsInput(host);
        } catch {
          // ignore
        }
      }
      setStep(2);
    } else if (step === 2) {
      if (parsedDomains.length === 0) {
        setError('Add at least one allowed domain so Scope Guard knows where the fence is.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      setStep(4);
    }
  };

  const handleCreate = () => {
    const newTarget: TargetMission = {
      id: `target-${Date.now()}`,
      name: name.trim(),
      baseUrl: baseUrl.trim(),
      allowedDomains: parsedDomains,
      authStatus: 'needs_signature',
      authorizedBy: '',
      authStatement: '',
      signedAt: null,
      lastScanAt: null,
      credentialSetId: credentialSetId || null,
      loginFlowRecorded,
      pagesMapped: 0,
      newPathsCount: 0,
      schedule: 'nightly',
      monitoringPaused: false,
    };
    onCreateMission(newTarget);
  };

  const stepsMeta = [
    { num: 1, title: 'What are we poking at?' },
    { num: 2, title: "Where's the fence?" },
    { num: 3, title: 'Bring your gear' },
    { num: 4, title: 'Review & Save' },
  ] as const;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white border border-indigo-200/80 rounded-2xl p-6 flex items-center gap-4">
        <MooMascot expression="curious" size={64} className="shrink-0" />
        <div>
          <h1 className="font-display text-2xl font-bold text-indigo-950">
            Let&apos;s set up a new mission
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Target Registrar — define your URL, set the scope fence, and bring optional test credentials.
          </p>
        </div>
      </div>

      {/* Step Indicator */}
      <nav aria-label="Mission setup steps" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {stepsMeta.map((s) => {
          const active = step === s.num;
          const completed = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num < step) {
                  setError(null);
                  setStep(s.num);
                }
              }}
              className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : completed
                  ? 'bg-teal-50 text-teal-900 border-teal-200 cursor-pointer'
                  : 'bg-white text-slate-500 border-indigo-100'
              }`}
            >
              <div className="tabular-nums opacity-80">Step {s.num}</div>
              <div className="font-semibold truncate mt-0.5">{s.title}</div>
            </button>
          );
        })}
      </nav>

      {/* Step Body */}
      <div className="bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-5">
        {error && (
          <div
            role="alert"
            className="bg-rose-50 border border-rose-300 text-rose-800 rounded-xl px-4 py-3 text-sm font-medium"
          >
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-indigo-950">
              1. What are we poking at?
            </h2>
            <div>
              <label htmlFor="mission-name" className="block text-sm font-semibold text-indigo-950 mb-1.5">
                Mission Name
              </label>
              <input
                id="mission-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Acme Staging Portal"
                className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-200 text-sm text-indigo-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="mission-url" className="block text-sm font-semibold text-indigo-950 mb-1.5">
                Base URL
              </label>
              <input
                id="mission-url"
                type="url"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://my-cool-app.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-200 text-sm font-mono text-indigo-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-indigo-950">
                2. Where&apos;s the fence?
              </h2>
              <button
                type="button"
                onClick={() => setShowDomainTip((v) => !v)}
                aria-expanded={showDomainTip}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Scope tip</span>
              </button>
            </div>

            {showDomainTip && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 text-xs text-indigo-900">
                Type like you&apos;re building a guest list for a party only your own apps are invited to.
              </div>
            )}

            <div>
              <label htmlFor="allowed-domains" className="block text-sm font-semibold text-indigo-950 mb-1.5">
                Allowed Domains (comma-separated)
              </label>
              <input
                id="allowed-domains"
                type="text"
                value={domainsInput}
                onChange={(e) => setDomainsInput(e.target.value)}
                placeholder="app.example.com, api.example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-200 text-sm font-mono text-indigo-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-xs text-slate-600 mt-1.5">
                Only these domains are inside the playground. Anything outside gets a big red NOPE from Scope Guard.
              </p>
            </div>

            {parsedDomains.length > 0 && (
              <div className="text-xs text-slate-600">
                Guest list preview:{' '}
                <span className="font-mono text-indigo-900 font-medium">
                  {parsedDomains.join(' · ')}
                </span>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-indigo-950">
              3. Bring your gear (Auth Vault, optional)
            </h2>
            <p className="text-sm text-slate-600">
              Got a login? Teach me how to sign in so I can explore past the front door.
            </p>
            <div>
              <label htmlFor="cred-select" className="block text-sm font-semibold text-indigo-950 mb-1.5">
                Credential Set from Secret Vault
              </label>
              <select
                id="cred-select"
                value={credentialSetId}
                onChange={(e) => setCredentialSetId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-200 text-sm text-indigo-950 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">None (Unauthenticated recon only)</option>
                {credentials.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            </div>

            <div className="border border-indigo-100 rounded-xl p-4 bg-indigo-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <KeyRound className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-indigo-950">
                    Login-Flow Recorder
                  </div>
                  <p className="text-xs text-slate-600">
                    Capture a multi-step SSO or MFA login sequence for replay.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLoginFlowRecorded((v) => !v)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  loginFlowRecorded
                    ? 'bg-teal-600 text-white'
                    : 'bg-white border border-indigo-200 text-indigo-900 hover:bg-indigo-50'
                }`}
              >
                {loginFlowRecorded ? 'Flow Recorded (4 steps)' : 'Record Login Flow'}
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-indigo-950">
              4. Review &amp; Save
            </h2>
            <dl className="divide-y divide-indigo-100 border border-indigo-100 rounded-xl bg-indigo-50/30">
              <div className="px-4 py-3 flex justify-between gap-4 text-sm">
                <dt className="text-slate-600">Mission Name</dt>
                <dd className="font-semibold text-indigo-950">{name}</dd>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4 text-sm">
                <dt className="text-slate-600">Base URL</dt>
                <dd className="font-mono text-indigo-950">{baseUrl}</dd>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4 text-sm">
                <dt className="text-slate-600">Allowed Domains</dt>
                <dd className="font-mono text-indigo-950">{parsedDomains.join(', ')}</dd>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4 text-sm">
                <dt className="text-slate-600">Auth Gear</dt>
                <dd className="text-indigo-950">
                  {credentialSetId
                    ? credentials.find((c) => c.id === credentialSetId)?.name
                    : 'Unauthenticated'}{' '}
                  {loginFlowRecorded ? '· Flow Recorded' : ''}
                </dd>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4 text-sm">
                <dt className="text-slate-600">Next Step</dt>
                <dd className="text-indigo-700 font-medium">
                  Sign Permission Slip before scanning
                </dd>
              </div>
            </dl>
          </div>
        )}

        {/* Footer Controls */}
        <div className="pt-4 border-t border-indigo-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setError(null);
              if (step === 1) onCancel();
              else setStep((s) => (s - 1) as 1 | 2 | 3 | 4);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-indigo-200 text-indigo-900 hover:bg-indigo-50 text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{step === 1 ? 'Cancel' : 'Back'}</span>
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCreate}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              <Rocket className="w-4 h-4" />
              <span>Create Mission</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
