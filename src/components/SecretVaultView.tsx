import React, { useState } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { ApiKeyEntry, CredentialSet } from '../types/moosa';
import { MooMascot } from './MooMascot';

interface SecretVaultViewProps {
  credentials: CredentialSet[];
  onAddCredential: (cred: CredentialSet) => void;
  onDeleteCredential: (id: string) => void;
  onRefreshSessions: () => void;
  apiKeys: ApiKeyEntry[];
  onMintApiKey: (name: string) => void;
  onRevokeApiKey: (id: string) => void;
}

export const SecretVaultView: React.FC<SecretVaultViewProps> = ({
  credentials,
  onAddCredential,
  onDeleteCredential,
  onRefreshSessions,
  apiKeys,
  onMintApiKey,
  onRevokeApiKey,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [credName, setCredName] = useState('');
  const [credType, setCredType] = useState<CredentialSet['type']>('Token');
  const [credIdentifier, setCredIdentifier] = useState('');
  const [newKeyName, setNewKeyName] = useState('Claude Code MCP');
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [sessionToast, setSessionToast] = useState(false);

  const handleAddCred = (e: React.FormEvent) => {
    e.preventDefault();
    if (!credName.trim() || !credIdentifier.trim()) return;
    onAddCredential({
      id: `cred-${Date.now()}`,
      name: credName.trim(),
      type: credType,
      identifier: credIdentifier.trim(),
      updatedAt: 'Added just now',
    });
    setCredName('');
    setCredIdentifier('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0 bg-indigo-50 border border-indigo-100 rounded-2xl p-2">
            <MooMascot expression="curious" size={64} />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-indigo-950">
              The Secret Vault (nosy robots not invited)
            </h1>
            <p className="text-xs text-slate-600 mt-1 inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-teal-600" />
              <span>Encrypted at rest. Even Moo can&apos;t peek without the key.</span>
            </p>
          </div>
        </div>
        <div className="text-xs font-mono text-indigo-900 tabular-nums">
          {credentials.length} credential sets stored · encrypted
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Credential Sets */}
        <section className="lg:col-span-7 bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Credential Sets
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Credentials</span>
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddCred}
              className="border border-indigo-200 rounded-xl p-4 bg-indigo-50/40 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  aria-label="Credential set label"
                  value={credName}
                  onChange={(e) => setCredName(e.target.value)}
                  placeholder="Label (e.g. Staging QA Admin)"
                  className="px-3 py-2 rounded-lg border border-indigo-200 bg-white text-xs text-indigo-950"
                />
                <select
                  aria-label="Credential type"
                  value={credType}
                  onChange={(e) => setCredType(e.target.value as CredentialSet['type'])}
                  className="px-3 py-2 rounded-lg border border-indigo-200 bg-white text-xs text-indigo-950"
                >
                  <option value="Basic">Basic</option>
                  <option value="Token">Token</option>
                  <option value="SSO">SSO</option>
                  <option value="MFA">MFA</option>
                  <option value="Custom Flow">Custom Flow</option>
                </select>
              </div>
              <input
                type="text"
                required
                aria-label="Credential identifier"
                value={credIdentifier}
                onChange={(e) => setCredIdentifier(e.target.value)}
                placeholder="Account email or token hint"
                className="w-full px-3 py-2 rounded-lg border border-indigo-200 bg-white text-xs font-mono text-indigo-950"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 rounded-lg border border-indigo-200 text-xs font-semibold text-indigo-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Save Encrypted Set
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-indigo-100">
            {credentials.map((cred) => (
              <div
                key={cred.id}
                className="py-3.5 flex items-center justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-sm text-indigo-950">
                      {cred.name}
                    </span>
                    <span className="text-xs font-mono text-indigo-700">· {cred.type}</span>
                  </div>
                  <div className="text-xs font-mono text-slate-500 truncate">
                    {cred.identifier} · {cred.updatedAt}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${cred.name}`}
                  onClick={() => onDeleteCredential(cred.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Right column: Session Replay Store, Account, API/MCP Access */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-indigo-950">
                Session Replay Store
              </h2>
              <ShieldCheck className="w-4 h-4 text-teal-600" />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Your cookies &amp; tokens, refreshed automatically so you don&apos;t have to log in 400 times a day.
            </p>
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onRefreshSessions();
                  setSessionToast(true);
                  setTimeout(() => setSessionToast(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-200 hover:bg-indigo-50 text-indigo-950 text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh All Sessions</span>
              </button>
              {sessionToast && (
                <span className="text-xs font-semibold text-teal-700">
                  Sessions refreshed
                </span>
              )}
            </div>
          </section>

          <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-2">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-indigo-600" />
              <h2 className="font-display text-base font-bold text-indigo-950">Account</h2>
            </div>
            <p className="text-xs text-slate-600">
              Just you in here — multiplayer mode coming later.
            </p>
          </section>

          <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-indigo-950">
                API / MCP Access
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Let other AI tools (Claude, Cursor, etc.) drive scans through MOOSA.
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                aria-label="New API key label"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-indigo-200 text-xs text-indigo-950"
              />
              <button
                type="button"
                onClick={() => onMintApiKey(newKeyName.trim() || 'MCP Client Key')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Mint a Key</span>
              </button>
            </div>

            <div className="divide-y divide-indigo-100">
              {apiKeys.map((k) => (
                <div key={k.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-indigo-950 truncate">{k.name}</div>
                    <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                      {k.maskedKey} · {k.createdAt}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label={`Copy ${k.name}`}
                      onClick={() => {
                        if (navigator.clipboard) navigator.clipboard.writeText(k.maskedKey).catch(() => {});
                        setCopiedKeyId(k.id);
                        setTimeout(() => setCopiedKeyId(null), 1500);
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-950 cursor-pointer"
                    >
                      {copiedKeyId === k.id ? (
                        <Check className="w-3.5 h-3.5 text-teal-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`Revoke ${k.name}`}
                      onClick={() => onRevokeApiKey(k.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
