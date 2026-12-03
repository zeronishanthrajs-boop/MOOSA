import React, { useState } from 'react';
import { Bell, Clock, Moon, PauseCircle, PlayCircle, TriangleAlert } from 'lucide-react';
import { AlertChannel, TargetMission, WatchSchedule } from '../types/moosa';
import { MooMascot } from './MooMascot';

interface NightWatchViewProps {
  targets: TargetMission[];
  selectedTargetId: string;
  onSelectTarget: (id: string) => void;
  onUpdateSchedule: (targetId: string, schedule: WatchSchedule) => void;
  onTogglePause: (targetId: string) => void;
  alertChannels: AlertChannel[];
  onToggleAlertChannel: (id: AlertChannel['id']) => void;
  onInspectDrift: () => void;
}

export const NightWatchView: React.FC<NightWatchViewProps> = ({
  targets,
  selectedTargetId,
  onSelectTarget,
  onUpdateSchedule,
  onTogglePause,
  alertChannels,
  onToggleAlertChannel,
  onInspectDrift,
}) => {
  const target = targets.find((t) => t.id === selectedTargetId) ?? targets[0];
  const [driftDismissed, setDriftDismissed] = useState(false);

  if (!target) return null;

  const activeTargetsCount = targets.filter((t) => !t.monitoringPaused).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <MooMascot expression={target.monitoringPaused ? 'apologetic' : 'curious'} size={64} className="shrink-0" />
          <div>
            <h1 className="font-display text-2xl font-bold text-indigo-950">
              While you sleep, Moo doesn&apos;t.
            </h1>
            <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
              Watching {activeTargetsCount} targets · next check-up: tonight 2am
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Target for Night Watch settings"
            value={target.id}
            onChange={(e) => onSelectTarget(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-indigo-200 bg-white text-sm font-semibold text-indigo-950"
          >
            {targets.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onTogglePause(target.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
              target.monitoringPaused
                ? 'bg-teal-600 hover:bg-teal-700 text-white'
                : 'border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-950'
            }`}
          >
            {target.monitoringPaused ? (
              <>
                <PlayCircle className="w-4 h-4" />
                <span>Wake Up (Resume Monitoring)</span>
              </>
            ) : (
              <>
                <PauseCircle className="w-4 h-4" />
                <span>Nap Time (Pause Monitoring)</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Drift Detector Banner */}
      {!driftDismissed && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <TriangleAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
            <p className="text-sm font-medium text-amber-950">
              Heads up — your login flow changed since last Tuesday. Want me to take a look?
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onInspectDrift}
              className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              Inspect Drift
            </button>
            <button
              type="button"
              onClick={() => setDriftDismissed(true)}
              className="px-3 py-2 rounded-xl border border-amber-300 text-amber-900 hover:bg-amber-100 text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Schedule Picker */}
        <section className="lg:col-span-5 bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Moon className="w-5 h-5 text-indigo-600" />
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Check-Up Schedule
            </h2>
          </div>
          <p className="text-xs text-slate-600">
            Pick how often Moo checks under the bed for <span className="font-semibold text-indigo-950">{target.name}</span>.
          </p>

          <div className="space-y-2.5">
            {[
              { id: 'nightly', label: 'Nightly', desc: 'Runs every day at 02:00 UTC' },
              { id: 'weekly', label: 'Weekly', desc: 'Runs Sundays at 03:00 UTC' },
              { id: 'on_deploy', label: 'On-Deploy', desc: 'Triggered automatically via CI webhook' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSchedule(target.id, opt.id as WatchSchedule)}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                  target.schedule === opt.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white border-indigo-200 text-indigo-950 hover:bg-indigo-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">{opt.label}</span>
                  <Clock className="w-4 h-4 opacity-75" />
                </div>
                <div
                  className={`text-xs mt-0.5 ${
                    target.schedule === opt.id ? 'text-indigo-100' : 'text-slate-500'
                  }`}
                >
                  {opt.desc}
                </div>
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-indigo-100">
            <div className="text-xs font-semibold text-indigo-950 mb-2">Recent Watch Alert</div>
            <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-3 text-xs text-indigo-950">
              New endpoint spotted: <code className="font-mono font-semibold">/api/v2/export</code>. Added to the Treasure Map, not yet explored.
            </div>
          </div>
        </section>

        {/* Alert Router */}
        <section className="lg:col-span-7 bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-teal-600" />
              <h2 className="font-display text-lg font-bold text-indigo-950">
                Alert Router
              </h2>
            </div>
            <span className="text-xs text-slate-500">Send the bad news here</span>
          </div>

          <div className="divide-y divide-indigo-100">
            {alertChannels.map((ch) => (
              <div
                key={ch.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="font-display font-bold text-sm text-indigo-950">
                    {ch.name}
                  </div>
                  <div className="text-xs font-mono text-slate-500">{ch.destination}</div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs text-slate-500">Send the bad news here →</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={ch.enabled}
                    aria-label={`Toggle ${ch.name} alerts`}
                    onClick={() => onToggleAlertChannel(ch.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      ch.enabled
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {ch.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
