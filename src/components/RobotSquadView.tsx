import React from 'react';
import {
  Bot,
  Cpu,
  Link2,
  Play,
  Radar,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  AgentMember,
  FeedEntry,
  ModelProvider,
  TargetMission,
} from '../types/moosa';
import { estimateScanCost } from '../utils/moosaLogic';
import { MooMascot } from './MooMascot';

interface RobotSquadViewProps {
  agents: AgentMember[];
  targets: TargetMission[];
  selectedTargetId: string;
  onSelectTarget: (id: string) => void;
  provider: ModelProvider;
  onChangeProvider: (p: ModelProvider) => void;
  reasoningEffort: number;
  onChangeReasoningEffort: (val: number) => void;
  parallelAgents: number;
  onChangeParallelAgents: (val: number) => void;
  feed: FeedEntry[];
  isScanning: boolean;
  onStartScan: (targetId: string) => void;
  blockedBanner: string | null;
}

const agentIcons: Record<string, React.ReactNode> = {
  'recon-bot': <Radar className="w-5 h-5 text-indigo-600" />,
  'exploit-bot': <Zap className="w-5 h-5 text-teal-600" />,
  'chain-bot': <Link2 className="w-5 h-5 text-indigo-600" />,
  'validator-bot': <ShieldCheck className="w-5 h-5 text-teal-600" />,
  'instinct-bot': <Sparkles className="w-5 h-5 text-indigo-600" />,
};

export const RobotSquadView: React.FC<RobotSquadViewProps> = ({
  agents,
  targets,
  selectedTargetId,
  onSelectTarget,
  provider,
  onChangeProvider,
  reasoningEffort,
  onChangeReasoningEffort,
  parallelAgents,
  onChangeParallelAgents,
  feed,
  isScanning,
  onStartScan,
  blockedBanner,
}) => {
  const snackBudget = estimateScanCost(provider, reasoningEffort, parallelAgents);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <MooMascot expression={isScanning ? 'mischievous' : 'proud'} size={64} className="shrink-0" />
          <div>
            <h1 className="font-display text-2xl font-bold text-indigo-950">
              Meet the squad
            </h1>
            <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
              {parallelAgents} agents on duty · Chain-Builder found 1 link
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Target for Robot Squad scan"
            value={selectedTargetId}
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
            onClick={() => onStartScan(selectedTargetId)}
            disabled={isScanning}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>{isScanning ? 'Agents Working…' : "Let's Snoop! (Start Scan)"}</span>
          </button>
        </div>
      </section>

      {blockedBanner && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-300 rounded-xl px-5 py-3.5 text-sm font-medium text-rose-900"
        >
          {blockedBanner}
        </div>
      )}

      {/* Agent Roster Trading Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {agents.map((agent, idx) => {
          const active = idx < parallelAgents;
          return (
            <article
              key={agent.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                active
                  ? 'bg-white border-indigo-200'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-100">
                    {agentIcons[agent.id] ?? <Bot className="w-5 h-5 text-indigo-600" />}
                  </div>
                  <span className="text-xs font-medium text-slate-600">
                    {active ? 'On Duty' : 'Standby'}
                  </span>
                </div>
                <div>
                  <h2 className="font-display font-bold text-base text-indigo-950">
                    {agent.name}
                  </h2>
                  <p className="text-xs text-indigo-700 font-medium">{agent.role}</p>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  &ldquo;{agent.motto}&rdquo;
                </p>
              </div>
              <div className="pt-2 border-t border-indigo-100 text-xs font-mono text-slate-500 truncate">
                {active ? agent.currentAction : 'Waiting for slot'}
              </div>
            </article>
          );
        })}
      </div>

      {/* Controls Panel & Live Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-600" />
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Squad Controls
            </h2>
          </div>

          <div>
            <label htmlFor="model-brain" className="block text-sm font-semibold text-indigo-950 mb-1.5">
              Pick your brain (Model Provider)
            </label>
            <select
              id="model-brain"
              value={provider}
              onChange={(e) => onChangeProvider(e.target.value as ModelProvider)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-200 bg-white text-sm text-indigo-950"
            >
              <option value="Google">Google</option>
              <option value="Anthropic">Anthropic</option>
              <option value="OpenAI">OpenAI</option>
              <option value="Local">Local</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm font-semibold text-indigo-950 mb-1.5">
              <label htmlFor="reasoning-slider">Reasoning Effort</label>
              <span className="font-mono text-xs text-indigo-700 tabular-nums">
                {reasoningEffort}%
              </span>
            </div>
            <input
              id="reasoning-slider"
              type="range"
              min={10}
              max={100}
              step={5}
              value={reasoningEffort}
              onChange={(e) => onChangeReasoningEffort(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>Quick Peek</span>
              <span>Deep Dive</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-indigo-100">
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3.5">
              <div className="text-xs text-slate-600">Snack budget this run</div>
              <div className="font-display text-xl font-bold text-indigo-950 tabular-nums mt-0.5">
                ${snackBudget.toFixed(2)}
              </div>
            </div>
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3.5">
              <div className="text-xs text-slate-600">Agents working at once</div>
              <div className="flex items-center gap-2 mt-1">
                <button
                  type="button"
                  aria-label="Decrease parallel agents"
                  onClick={() => onChangeParallelAgents(Math.max(1, parallelAgents - 1))}
                  className="w-7 h-7 rounded-lg border border-indigo-200 bg-white text-indigo-950 font-bold text-sm cursor-pointer"
                >
                  -
                </button>
                <span className="font-display text-lg font-bold text-indigo-950 tabular-nums w-5 text-center">
                  {parallelAgents}
                </span>
                <button
                  type="button"
                  aria-label="Increase parallel agents"
                  onClick={() => onChangeParallelAgents(Math.min(5, parallelAgents + 1))}
                  className="w-7 h-7 rounded-lg border border-indigo-200 bg-white text-indigo-950 font-bold text-sm cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 bg-slate-900 text-slate-100 rounded-2xl p-6 space-y-4 border border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-teal-400" />
              <h2 className="font-display text-base font-bold text-white">
                Squad Dispatch Log
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {feed.length} events
            </span>
          </div>

          <ul className="space-y-2.5 text-xs font-mono max-h-72 overflow-y-auto pr-1">
            {feed.map((entry) => (
              <li
                key={entry.id}
                className="py-1.5 border-b border-slate-800/80 last:border-0 leading-relaxed"
              >
                <span className="text-slate-500 tabular-nums mr-2">{entry.timestamp}</span>
                <span className="text-teal-300 font-semibold mr-2">[{entry.agent}]</span>
                <span
                  className={
                    entry.kind === 'blocked'
                      ? 'text-rose-300'
                      : entry.kind === 'interesting'
                      ? 'text-amber-300'
                      : entry.kind === 'validated'
                      ? 'text-emerald-300'
                      : 'text-slate-200'
                  }
                >
                  {entry.message}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
