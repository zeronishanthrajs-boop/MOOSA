import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Blocks,
  Boxes,
  Flame,
  Play,
  Plus,
  Repeat,
  Search,
  Trash2,
  Waypoints,
} from 'lucide-react';
import {
  AutomationNode,
  FuzzResult,
  PluginItem,
  ProxyRequest,
  TargetMission,
} from '../types/moosa';
import { filterProxyLogs, isUrlInScope } from '../utils/moosaLogic';
import { MooMascot } from './MooMascot';

interface TinkerTableViewProps {
  proxyLogs: ProxyRequest[];
  targets: TargetMission[];
  selectedTargetId: string;
  automationNodes: AutomationNode[];
  onAddAutomationNode: (node: AutomationNode) => void;
  onRemoveAutomationNode: (id: string) => void;
  onClearAutomationNodes: () => void;
  plugins: PluginItem[];
  onTogglePlugin: (id: string) => void;
}

type TinkerTab = 'proxy' | 'repeater' | 'fuzzer' | 'builder' | 'plugins';

export const TinkerTableView: React.FC<TinkerTableViewProps> = ({
  proxyLogs,
  targets,
  selectedTargetId,
  automationNodes,
  onAddAutomationNode,
  onRemoveAutomationNode,
  onClearAutomationNodes,
  plugins,
  onTogglePlugin,
}) => {
  const [tab, setTab] = useState<TinkerTab>('proxy');
  const [proxyQuery, setProxyQuery] = useState('');
  const [selectedLogId, setSelectedLogId] = useState<string>(proxyLogs[0]?.id ?? '');

  // Repeater state
  const [repMethod, setRepMethod] = useState('GET');
  const [repUrl, setRepUrl] = useState('https://api-staging.acme-store.dev/api/v2/export?org_id=1042');
  const [repHeaders, setRepHeaders] = useState('Authorization: Bearer tok_tenant_1001_sandbox\nX-Moosa-Repeater: true');
  const [repBody, setRepBody] = useState('');
  const [repResponse, setRepResponse] = useState<string | null>(null);

  // Fuzzer state
  const [fuzzUrl, setFuzzUrl] = useState('https://api-staging.acme-store.dev/api/users/FUZZ');
  const [fuzzWordlist, setFuzzWordlist] = useState('Auth Bypass & IDOR IDs');
  const [fuzzResults, setFuzzResults] = useState<FuzzResult[]>([]);
  const [fuzzError, setFuzzError] = useState<string | null>(null);

  const activeTarget = targets.find((t) => t.id === selectedTargetId) ?? targets[0];
  const filteredLogs = useMemo(
    () => filterProxyLogs(proxyLogs, proxyQuery),
    [proxyLogs, proxyQuery]
  );
  const selectedLog =
    filteredLogs.find((l) => l.id === selectedLogId) ?? filteredLogs[0] ?? null;

  const handleSendRepeater = () => {
    const scopeAllowed = activeTarget
      ? isUrlInScope(repUrl, activeTarget.allowedDomains)
      : true;
    if (!scopeAllowed) {
      setRepResponse(
        `SCOPE GUARD BLOCKED\nURL "${repUrl}" is outside allowed domains (${activeTarget.allowedDomains.join(', ')}).`
      );
      return;
    }
    setRepResponse(
      `HTTP/1.1 200 OK\nContent-Type: application/json\nX-Replay-Duration: 64ms\n\n{\n  "status": "replayed",\n  "method": "${repMethod}",\n  "target": "${repUrl}",\n  "note": "Sandbox response captured cleanly"\n}`
    );
  };

  const handleRunFuzzer = () => {
    setFuzzError(null);
    if (activeTarget && !isUrlInScope(fuzzUrl, activeTarget.allowedDomains)) {
      setFuzzError(
        `Scope Guard blocked fuzz run — target URL must stay within ${activeTarget.allowedDomains.join(', ')}.`
      );
      return;
    }
    const payloads =
      fuzzWordlist === 'Auth Bypass & IDOR IDs'
        ? ['1', '42', '1042', 'admin', '../1']
        : ["' OR 1=1--", '{{7*7}}', 'http://127.0.0.1:9100', '<svg onload=alert(1)>', 'null'];

    setFuzzResults(
      payloads.map((p, i) => ({
        id: `fr-${i}`,
        payload: p,
        status: i === 2 ? 200 : i === 0 ? 403 : 400,
        length: 140 + i * 73,
        durationMs: 28 + i * 11,
        flagged: i === 2,
      }))
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <MooMascot expression="mischievous" size={64} className="shrink-0" />
          <div>
            <h1 className="font-display text-2xl font-bold text-indigo-950">
              Roll up your sleeves
            </h1>
            <p className="text-sm text-slate-600 tabular-nums mt-0.5">
              Proxy running · {proxyLogs.length} requests captured (128 session total)
            </p>
          </div>
        </div>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-indigo-200 rounded-xl w-fit">
        {[
          { id: 'proxy', label: 'Interception Proxy', icon: <Waypoints className="w-3.5 h-3.5" /> },
          { id: 'repeater', label: 'Repeater', icon: <Repeat className="w-3.5 h-3.5" /> },
          { id: 'fuzzer', label: 'Fuzzer', icon: <Flame className="w-3.5 h-3.5" /> },
          { id: 'builder', label: 'Automation Builder', icon: <Blocks className="w-3.5 h-3.5" /> },
          { id: 'plugins', label: 'Plugin Marketplace', icon: <Boxes className="w-3.5 h-3.5" /> },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as TinkerTab)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === item.id
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:text-indigo-950'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Tab 1: Interception Proxy */}
      {tab === 'proxy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-indigo-200/80 rounded-2xl p-5 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label="Search proxy requests"
                value={proxyQuery}
                onChange={(e) => setProxyQuery(e.target.value)}
                placeholder="Find that one weird request… (try status:500 or param:token)"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-indigo-200 text-xs font-mono text-indigo-950"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-indigo-100 text-slate-500">
                    <th className="py-2 px-2 font-semibold">Method</th>
                    <th className="py-2 px-2 font-semibold">URL</th>
                    <th className="py-2 px-2 font-semibold text-right">Status</th>
                    <th className="py-2 px-2 font-semibold text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/70">
                  {filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      onClick={() => setSelectedLogId(log.id)}
                      className={`cursor-pointer transition-colors ${
                        selectedLog?.id === log.id ? 'bg-indigo-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5 px-2 font-mono font-semibold text-indigo-700">
                        {log.method}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-indigo-950 truncate max-w-[260px]">
                        {log.url}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-right tabular-nums font-semibold">
                        {log.status}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-right tabular-nums text-slate-500">
                        {log.durationMs}ms
                      </td>
                    </tr>
                  ))}
                  {filteredLogs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-500">
                        No captured requests match &ldquo;{proxyQuery}&rdquo;.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-indigo-200/80 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-indigo-950">
                Captured Traffic Inspector
              </h2>
              {selectedLog && (
                <button
                  type="button"
                  onClick={() => {
                    setRepMethod(selectedLog.method);
                    setRepUrl(`${activeTarget?.baseUrl ?? 'https://api-staging.acme-store.dev'}${selectedLog.url}`);
                    setTab('repeater');
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap cursor-pointer"
                >
                  Send to Repeater
                </button>
              )}
            </div>

            {selectedLog ? (
              <div className="space-y-3">
                <pre className="bg-slate-900 text-slate-100 rounded-xl p-3.5 text-xs font-mono overflow-x-auto">
                  {selectedLog.requestRaw}
                </pre>
                <pre className="bg-slate-900 text-teal-200 rounded-xl p-3.5 text-xs font-mono overflow-x-auto">
                  {selectedLog.responseRaw}
                </pre>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Select a row to inspect headers and payload.</p>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Repeater */}
      {tab === 'repeater' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-indigo-950">
                Repeater — Send it again, but meaner.
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Tweak parameters, headers, or HTTP verbs inside your allowed scope.
              </p>
            </div>

            <div className="flex gap-2">
              <select
                aria-label="HTTP Method"
                value={repMethod}
                onChange={(e) => setRepMethod(e.target.value)}
                className="px-3 py-2 rounded-xl border border-indigo-200 text-xs font-mono font-bold text-indigo-950 bg-white"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
              </select>
              <input
                type="text"
                aria-label="Target request URL"
                value={repUrl}
                onChange={(e) => setRepUrl(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-indigo-200 text-xs font-mono text-indigo-950"
              />
            </div>

            <div>
              <label htmlFor="rep-headers" className="block text-xs font-semibold text-indigo-950 mb-1">
                Headers
              </label>
              <textarea
                id="rep-headers"
                rows={3}
                value={repHeaders}
                onChange={(e) => setRepHeaders(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-indigo-200 text-xs font-mono text-indigo-950"
              />
            </div>

            <div>
              <label htmlFor="rep-body" className="block text-xs font-semibold text-indigo-950 mb-1">
                Request Body (optional)
              </label>
              <textarea
                id="rep-body"
                rows={3}
                value={repBody}
                onChange={(e) => setRepBody(e.target.value)}
                placeholder='{"org_id": 1042}'
                className="w-full px-3 py-2 rounded-xl border border-indigo-200 text-xs font-mono text-indigo-950"
              />
            </div>

            <button
              type="button"
              onClick={handleSendRepeater}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Send Request</span>
            </button>
          </section>

          <section className="bg-slate-900 text-slate-100 rounded-2xl p-6 space-y-3 border border-slate-800">
            <h2 className="font-display text-base font-bold text-white">
              Repeater Response
            </h2>
            <pre className="text-xs font-mono text-teal-200 whitespace-pre-wrap leading-relaxed">
              {repResponse ?? 'Click "Send Request" to inspect the live sandbox response.'}
            </pre>
          </section>
        </div>
      )}

      {/* Tab 3: Fuzzer */}
      {tab === 'fuzzer' && (
        <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-indigo-950">
              Fuzzer — Throw spaghetti at the wall (safely, in-scope only).
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Place <code className="font-mono text-indigo-700">FUZZ</code> in your URL to test payload mutations.
            </p>
          </div>

          {fuzzError && (
            <div role="alert" className="bg-rose-50 border border-rose-300 text-rose-800 rounded-xl px-4 py-3 text-xs font-semibold">
              {fuzzError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <input
              type="text"
              aria-label="Fuzzer target URL"
              value={fuzzUrl}
              onChange={(e) => setFuzzUrl(e.target.value)}
              className="md:col-span-6 px-3.5 py-2.5 rounded-xl border border-indigo-200 text-xs font-mono text-indigo-950"
            />
            <select
              aria-label="Payload wordlist"
              value={fuzzWordlist}
              onChange={(e) => setFuzzWordlist(e.target.value)}
              className="md:col-span-4 px-3.5 py-2.5 rounded-xl border border-indigo-200 text-xs font-medium text-indigo-950 bg-white"
            >
              <option value="Auth Bypass & IDOR IDs">Auth Bypass &amp; IDOR IDs</option>
              <option value="Injection & SSRF Canaries">Injection &amp; SSRF Canaries</option>
            </select>
            <button
              type="button"
              onClick={handleRunFuzzer}
              className="md:col-span-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              Run Fuzzer
            </button>
          </div>

          {fuzzResults.length > 0 && (
            <div className="overflow-x-auto border-t border-indigo-100 pt-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-indigo-100 text-slate-500">
                    <th className="py-2 px-2 font-semibold">Payload</th>
                    <th className="py-2 px-2 font-semibold text-right">Status</th>
                    <th className="py-2 px-2 font-semibold text-right">Length</th>
                    <th className="py-2 px-2 font-semibold text-right">Latency</th>
                    <th className="py-2 px-2 font-semibold text-right">Anomaly</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100">
                  {fuzzResults.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2 px-2 font-mono text-indigo-950">{row.payload}</td>
                      <td className="py-2 px-2 font-mono text-right tabular-nums">{row.status}</td>
                      <td className="py-2 px-2 font-mono text-right tabular-nums">{row.length} B</td>
                      <td className="py-2 px-2 font-mono text-right tabular-nums">{row.durationMs}ms</td>
                      <td className="py-2 px-2 text-right font-semibold">
                        {row.flagged ? (
                          <span className="text-teal-700">Interesting (200 OK)</span>
                        ) : (
                          <span className="text-slate-400">Baseline</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tab 4: Node-Based Automation Builder */}
      {tab === 'builder' && (
        <section className="bg-white border border-indigo-200/80 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-indigo-950">
                Node-Based Automation Builder
              </h2>
              <p className="text-xs text-slate-600">
                Chain triggers, scope filters, probes, and alerts into custom security workflows.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onAddAutomationNode({
                    id: `node-${Date.now()}`,
                    kind: 'exploit',
                    title: 'Header Reflection Probe',
                    subtitle: 'Check Host & Origin reflection safely',
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Probe Block</span>
              </button>
              {automationNodes.length > 0 && (
                <button
                  type="button"
                  onClick={onClearAutomationNodes}
                  className="px-3 py-2 rounded-xl border border-indigo-200 text-xs font-semibold text-indigo-900 hover:bg-indigo-50 cursor-pointer"
                >
                  Clear Canvas
                </button>
              )}
            </div>
          </div>

          {automationNodes.length === 0 ? (
            <div className="border-2 border-dashed border-indigo-200 rounded-2xl p-10 text-center space-y-2 bg-indigo-50/30">
              <MooMascot expression="curious" size={64} className="mx-auto" />
              <p className="text-sm font-medium text-indigo-950">
                Drag blocks here to build your own little robot. No code required, promise.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3 p-4 bg-indigo-50/40 border border-indigo-100 rounded-2xl">
              {automationNodes.map((node, index) => (
                <React.Fragment key={node.id}>
                  <div className="bg-white border border-indigo-200 rounded-xl p-3.5 w-52 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-semibold text-indigo-600 uppercase">
                        {node.kind}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${node.title}`}
                        onClick={() => onRemoveAutomationNode(node.id)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="font-display font-bold text-sm text-indigo-950">
                      {node.title}
                    </div>
                    <div className="text-xs text-slate-600">{node.subtitle}</div>
                  </div>
                  {index < automationNodes.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-indigo-400 shrink-0" />
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 5: Plugin Marketplace */}
      {tab === 'plugins' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plugins.map((plugin) => (
            <article
              key={plugin.id}
              className="bg-white border border-indigo-200/80 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-indigo-700">
                    {plugin.category} · {plugin.author}
                  </span>
                  <span className="text-xs font-semibold text-teal-800">
                    Sandboxed — can&apos;t touch the rest of your system
                  </span>
                </div>
                <h2 className="font-display text-base font-bold text-indigo-950">
                  {plugin.name}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">{plugin.description}</p>
              </div>
              <div className="flex items-center justify-end pt-2 border-t border-indigo-100">
                <button
                  type="button"
                  onClick={() => onTogglePlugin(plugin.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                    plugin.installed
                      ? 'border border-indigo-200 text-indigo-900 hover:bg-indigo-50'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {plugin.installed ? 'Uninstall Plugin' : 'Install Plugin'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
