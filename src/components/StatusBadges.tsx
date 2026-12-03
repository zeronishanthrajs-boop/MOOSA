import React from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Info,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { AuthStatus, FindingStatus, Severity } from '../types/moosa';

// Untouchable industry-standard severity styling — never reskinned cute, never used for decoration
export const SeverityBadge: React.FC<{ severity: Severity }> = ({ severity }) => {
  const styles: Record<Severity, { bg: string; text: string; border: string; icon: React.ReactNode }> = {
    Critical: {
      bg: 'bg-red-50',
      text: 'text-red-700',
      border: 'border-red-300',
      icon: <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0" />,
    },
    High: {
      bg: 'bg-orange-50',
      text: 'text-orange-700',
      border: 'border-orange-300',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-orange-600 shrink-0" />,
    },
    Medium: {
      bg: 'bg-yellow-50',
      text: 'text-yellow-800',
      border: 'border-yellow-300',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-yellow-600 shrink-0" />,
    },
    Low: {
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-300',
      icon: <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />,
    },
    Info: {
      bg: 'bg-slate-100',
      text: 'text-slate-700',
      border: 'border-slate-300',
      icon: <Info className="w-3.5 h-3.5 text-slate-600 shrink-0" />,
    },
  };

  const s = styles[severity];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 ${s.bg} ${s.text} ${s.border}`}
    >
      {s.icon}
      <span>{severity}</span>
    </span>
  );
};

export const AuthStatusBadge: React.FC<{ status: AuthStatus }> = ({ status }) => {
  if (status === 'signed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-teal-300 bg-teal-50 text-teal-800 text-xs font-semibold whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
        <span>Signed &amp; Ready</span>
      </span>
    );
  }
  if (status === 'revoked') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-rose-300 bg-rose-50 text-rose-800 text-xs font-semibold whitespace-nowrap shrink-0">
        <Ban className="w-3.5 h-3.5 text-rose-600 shrink-0" />
        <span>Revoked</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-indigo-200 bg-indigo-50 text-indigo-800 text-xs font-semibold whitespace-nowrap shrink-0">
      <Lock className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
      <span>Needs Signature</span>
    </span>
  );
};

export const FindingStatusLabel: React.FC<{ status: FindingStatus }> = ({ status }) => {
  const labels: Record<FindingStatus, string> = {
    New: 'New',
    Validated: 'Validated',
    Fixed: 'Fixed',
    'Regression-Locked': 'Regression-Locked',
  };
  return (
    <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
      {labels[status]}
    </span>
  );
};
