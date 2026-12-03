import React, { useState } from 'react';
import {
  Compass,
  GitBranch,
  HelpCircle,
  List,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  EndpointCategory,
  EndpointNode,
  TargetMission,
} from '../types/moosa';
import { filterEndpoints } from '../utils/moosaLogic';
import { MooMascot } from './MooMascot';

interface TreasureMapViewProps {
  targets: TargetMission[];
  selectedTargetId: string;
  onSelectTarget: (id: string) => void;
  endpoints: EndpointNode[];
  onRemapTarget: (targetId: string) => void;
  onNavigateToSlip: () => void;
}

const CATEGORIES: Array<EndpointCategory | 'All'> = [
  'All',
  'Page',
  'API',
  'GraphQL',
  'WebSocket',
];

export const TreasureMapView: React.FC<TreasureMapViewProps> = ({
  targets,
  selectedTargetId,
  onSelectTarget,
  endpoints,
  onRemapTarget,
  onNavigateToSlip,
}) => {
  const target = targets.find((t) => t.id === selectedTargetId) ?? targets[0];
  const [categoryFilter, setCategoryFilter] = useState<EndpointCategory | 'All'>('All');
  const [viewMode, setViewMode] = useState<'graph' | 'list'>('graph');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showMethodTip, setShowMethodTip] = useState(false);

  if (!target) {
    return null;
  }

  const targetEndpoints = filterEndpoints(endpoints, target.id, categoryFilter);
  const allTargetEndpoints = endpoints.filter((e) => e.targetId === target.id);
  const activeNode =
    targetEndpoints.find((n) => n.id === selectedNodeId) ?? targetEndpoints[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <MooMascot expression="curious" size={64} className="shrink-0" />
          <div>
            <h1 className="font-display text-2xl font-bold text-indigo-950">
              Here&apos;s everywhere we&apos;ve poked so far
            </h1>
            <p className="text-sm text-slate-600 tabular-nums mt-0.5">
              {target.pagesMapped} pages mapped · {target.lastScanAt ? `last crawled ${target.lastScanAt}` : 'awaiting initial crawl'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Select target for Treasure Map"
            value={target.id}
            onChange={(e) => {
              onSelectTarget(e.target.value);
              setSelectedNodeId(null);
            }}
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
            onClick={() => onRemapTarget(target.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>Re-map Now (Crawl Target)</span>
          </button>
        </div>
      </section>

      {target.authStatus !== 'signed' && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-300 rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-sm font-medium text-rose-900">
            <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Scan blocked — this mission doesn&apos;t have a signed permission slip yet.</span>
          </div>
          <button
            type="button"
            onClick={onNavigateToSlip}
            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            Sign Permission Slip
          </button>
        </div>
      )}

      {target.newPathsCount > 0 && (
        <div className="bg-teal-50 border border-teal-200 rounded-xl px-5 py-3.5 flex items-center gap-3 text-sm text-teal-950 font-medium">
          <Sparkles className="w-4 h-4 text-teal-600 shrink-0" />
          <span>
            {target.newPathsCount} new paths appeared since last week&apos;s crawl — somebody shipped something!
          </span>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-white border border-indigo-200 rounded-xl">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowMethodTip((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-700 hover:text-indigo-900 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            <span>GET / HEAD / OPTIONS only</span>
          </button>

          <div className="flex items-center gap-1 p-1 bg-white border border-indigo-200 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('graph')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === 'graph'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Map Graph</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-indigo-950'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
          </div>
        </div>
      </div>

      {showMethodTip && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 text-xs text-indigo-950">
          We only knock politely during recon — no DELETE buttons get pressed by accident.
        </div>
      )}

      {allTargetEndpoints.length === 0 ? (
        <section className="bg-white border border-indigo-200/80 rounded-2xl p-10 text-center space-y-3">
          <MooMascot expression="curious" size={88} className="mx-auto" />
          <h2 className="font-display text-lg font-bold text-indigo-950">No map yet</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            No map yet — hit &apos;Re-map Now&apos; and Moo will go exploring (politely, and only where allowed).
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Graph or List Surface */}
          <div className="lg:col-span-8 bg-white border border-indigo-200/80 rounded-2xl p-5">
            {viewMode === 'graph' ? (
              <div className="overflow-x-auto">
                <svg
                  viewBox="0 0 800 340"
                  className="w-full min-w-[580px] h-80 bg-indigo-50/40 rounded-xl border border-indigo-100"
                  role="img"
                  aria-label="Interactive endpoint treasure map graph"
                >
                  {/* Edges */}
                  {targetEndpoints.map((node) => {
                    if (!node.parentId) return null;
                    const parent = targetEndpoints.find((p) => p.id === node.parentId);
                    if (!parent) return null;
                    return (
                      <line
                        key={`edge-${node.id}`}
                        x1={parent.x}
                        y1={parent.y + 20}
                        x2={node.x}
                        y2={node.y - 20}
                        stroke="#A5B4FC"
                        strokeWidth="2"
                        strokeDasharray={node.isNewSinceLastCrawl ? '5 4' : undefined}
                      />
                    );
                  })}

                  {/* Nodes */}
                  {targetEndpoints.map((node) => {
                    const selected = activeNode?.id === node.id;
                    return (
                      <g
                        key={node.id}
                        transform={`translate(${node.x}, ${node.y})`}
                        onClick={() => setSelectedNodeId(node.id)}
                        className="cursor-pointer"
                      >
                        <rect
                          x="-92"
                          y="-22"
                          width="184"
                          height="44"
                          rx="12"
                          fill={selected ? '#4F46E5' : '#FFFFFF'}
                          stroke={
                            node.isNewSinceLastCrawl
                              ? '#0D9488'
                              : selected
                              ? '#312E81'
                              : '#C7D2FE'
                          }
                          strokeWidth={selected || node.isNewSinceLastCrawl ? '2.5' : '1.5'}
                        />
                        <text
                          x="0"
                          y="-2"
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="600"
                          fontFamily="JetBrains Mono, monospace"
                          fill={selected ? '#FFFFFF' : '#1E1B4B'}
                        >
                          {node.path.length > 22 ? `${node.path.slice(0, 21)}…` : node.path}
                        </text>
                        <text
                          x="0"
                          y="13"
                          textAnchor="middle"
                          fontSize="9.5"
                          fill={selected ? '#E0E7FF' : '#64748B'}
                        >
                          {node.method} · {node.category}
                          {node.isNewSinceLastCrawl ? ' · NEW' : ''}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-indigo-100 text-xs text-slate-500">
                      <th className="py-2.5 px-3 font-semibold">Method</th>
                      <th className="py-2.5 px-3 font-semibold">Path</th>
                      <th className="py-2.5 px-3 font-semibold">Type</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-indigo-100/70">
                    {targetEndpoints.map((ep) => (
                      <tr
                        key={ep.id}
                        onClick={() => setSelectedNodeId(ep.id)}
                        className={`cursor-pointer transition-colors ${
                          activeNode?.id === ep.id ? 'bg-indigo-50' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-mono text-xs font-semibold text-indigo-700">
                          {ep.method}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-xs text-indigo-950">
                          {ep.path}
                          {ep.isNewSinceLastCrawl && (
                            <span className="ml-2 text-teal-700 font-sans font-semibold">
                              · New
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-xs text-slate-600">{ep.category}</td>
                        <td className="py-2.5 px-3 font-mono text-xs text-right tabular-nums text-slate-700">
                          {ep.statusCode}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Selected Node Inspector */}
          <aside className="lg:col-span-4 bg-white border border-indigo-200/80 rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-indigo-950">
              Endpoint Inspector
            </h2>
            {activeNode ? (
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Path</dt>
                  <dd className="font-mono font-semibold text-indigo-950 break-all mt-0.5">
                    {activeNode.path}
                  </dd>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-indigo-100">
                  <dt className="text-xs text-slate-500">Safe Recon Method</dt>
                  <dd className="font-mono text-xs font-semibold text-indigo-700">
                    {activeNode.method}
                  </dd>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-indigo-100">
                  <dt className="text-xs text-slate-500">Category</dt>
                  <dd className="text-xs font-medium text-indigo-950">{activeNode.category}</dd>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-indigo-100">
                  <dt className="text-xs text-slate-500">HTTP Status</dt>
                  <dd className="font-mono text-xs tabular-nums text-indigo-950">
                    {activeNode.statusCode}
                  </dd>
                </div>
                <div className="pt-2 border-t border-indigo-100">
                  <dt className="text-xs text-slate-500 mb-1">Discovered Parameters</dt>
                  <dd className="font-mono text-xs text-slate-700">
                    {activeNode.params.length > 0
                      ? activeNode.params.join(' · ')
                      : 'No query or body parameters detected'}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-xs text-slate-500">
                No endpoints match the current filter.
              </p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
