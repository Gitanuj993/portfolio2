import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../../services/api';
import { Activity, Play, RefreshCw, Trash2, Globe } from 'lucide-react';

interface ProbeSample {
  id: number;
  target: string;
  durationMs: number;
  statusLabel: string;
  timestamp: string;
}

type ProbeTargetId = 'origin-root' | 'firestore-settings' | 'firestore-projects';

const PROBE_TARGETS: Record<ProbeTargetId, { label: string; description: string }> = {
  'origin-root': {
    label: 'Origin Document (/)',
    description: 'Live HTTP fetch with cache: no-store against current app host',
  },
  'firestore-settings': {
    label: 'Firestore Settings Read',
    description: 'Live Cloud Firestore document query via api.getSettings()',
  },
  'firestore-projects': {
    label: 'Firestore Projects Query',
    description: 'Live Cloud Firestore collection query via api.getProjects()',
  },
};

function computePercentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return Number(sorted[idx].toFixed(2));
}

export const LatencySimulatorDemo: React.FC = () => {
  const [targetId, setTargetId] = useState<ProbeTargetId>('origin-root');
  const [samples, setSamples] = useState<ProbeSample[]>([]);
  const [isProbing, setIsProbing] = useState(false);
  const [autoPoll, setAutoPoll] = useState(false);
  const nextSampleId = useRef(1);

  // Real Navigation Timing API read from current browser session
  const navTiming = useMemo(() => {
    const entries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const nav = entries[0];
    if (!nav) return null;
    return {
      dnsMs: Math.max(0, Number((nav.domainLookupEnd - nav.domainLookupStart).toFixed(1))),
      tcpMs: Math.max(0, Number((nav.connectEnd - nav.connectStart).toFixed(1))),
      ttfbMs: Math.max(0, Number((nav.responseStart - nav.requestStart).toFixed(1))),
      domInteractiveMs: Math.max(0, Number(nav.domInteractive.toFixed(1))),
      transferSizeKb: nav.transferSize ? Number((nav.transferSize / 1024).toFixed(1)) : 0,
    };
  }, []);

  const runProbe = useCallback(async (selectedTarget: ProbeTargetId) => {
    setIsProbing(true);
    const t0 = performance.now();
    let statusLabel = 'OK';

    try {
      if (selectedTarget === 'origin-root') {
        const res = await fetch(`/?probe=${Date.now()}`, { cache: 'no-store' });
        statusLabel = `HTTP ${res.status}`;
      } else if (selectedTarget === 'firestore-settings') {
        await api.getSettings();
        statusLabel = '200 OK';
      } else {
        await api.getProjects();
        statusLabel = '200 OK';
      }
    } catch {
      statusLabel = 'ERR';
    }

    const durationMs = Number((performance.now() - t0).toFixed(2));
    const sample: ProbeSample = {
      id: nextSampleId.current++,
      target: PROBE_TARGETS[selectedTarget].label,
      durationMs,
      statusLabel,
      timestamp: new Date().toLocaleTimeString(),
    };

    setSamples((prev) => [...prev.slice(-23), sample]);
    setIsProbing(false);
  }, []);

  useEffect(() => {
    runProbe('origin-root');
  }, [runProbe]);

  useEffect(() => {
    if (!autoPoll) return;
    const timer = setInterval(() => {
      runProbe(targetId);
    }, 2000);
    return () => clearInterval(timer);
  }, [autoPoll, targetId, runProbe]);

  const runBurst = async () => {
    for (let i = 0; i < 5; i++) {
      await runProbe(targetId);
    }
  };

  const stats = useMemo(() => {
    if (samples.length === 0) {
      return { p50: 0, p95: 0, p99: 0, latest: 0 };
    }
    const sorted = [...samples.map((s) => s.durationMs)].sort((a, b) => a - b);
    return {
      p50: computePercentile(sorted, 50),
      p95: computePercentile(sorted, 95),
      p99: computePercentile(sorted, 99),
      latest: samples[samples.length - 1].durationMs,
    };
  }, [samples]);

  const maxChartHeight = Math.max(40, ...samples.map((s) => s.durationMs));

  return (
    <div className="space-y-4">
      {/* Live Measured Percentiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8F8F7] border border-[#E5E5E0] p-3 text-xs">
        <div>
          <span className="font-mono text-[10px] uppercase text-[#666666] block">Latest RTT</span>
          <span className="font-mono font-semibold text-[#171717] tabular-nums">
            {samples.length ? `${stats.latest} ms` : '—'}
          </span>
        </div>
        <div>
          <span className="font-mono text-[10px] uppercase text-[#666666] block">Measured P50</span>
          <span className="font-mono font-semibold text-[#171717] tabular-nums">
            {samples.length ? `${stats.p50} ms` : '—'}
          </span>
        </div>
        <div>
          <span className="font-mono text-[10px] uppercase text-[#666666] block">Measured P95</span>
          <span className="font-mono font-semibold text-[#171717] tabular-nums">
            {samples.length ? `${stats.p95} ms` : '—'}
          </span>
        </div>
        <div>
          <span className="font-mono text-[10px] uppercase text-[#666666] block">Measured P99</span>
          <span
            className={`font-mono font-semibold tabular-nums ${
              stats.p99 > 250 ? 'text-red-700' : 'text-[#1B4332]'
            }`}
          >
            {samples.length ? `${stats.p99} ms` : '—'}
          </span>
        </div>
      </div>

      {/* Probe Target & Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-white border border-[#E5E5E0] p-4 rounded-xs text-xs items-center">
        <div className="lg:col-span-5 space-y-1.5">
          <span className="font-mono text-[10px] uppercase text-[#666666] block">
            Live Probe Target
          </span>
          <select
            value={targetId}
            onChange={(e) => setTargetId(e.target.value as ProbeTargetId)}
            aria-label="Select live endpoint to probe"
            className="w-full px-3 py-2 text-xs bg-[#FDFDFD] border border-[#DCDCDC] rounded-xs focus:border-[#1B4332] focus:outline-none"
          >
            {(Object.keys(PROBE_TARGETS) as ProbeTargetId[]).map((id) => (
              <option key={id} value={id}>
                {PROBE_TARGETS[id].label}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-[#666666]">{PROBE_TARGETS[targetId].description}</p>
        </div>

        <div className="lg:col-span-7 flex flex-wrap items-center gap-2 lg:justify-end">
          <button
            type="button"
            disabled={isProbing}
            onClick={() => runProbe(targetId)}
            className="px-3.5 py-2 text-xs font-medium bg-[#171717] hover:bg-[#1B4332] disabled:opacity-50 text-white rounded-xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Play className="w-3 h-3" />
            <span>{isProbing ? 'Probing...' : 'Run Live Probe'}</span>
          </button>

          <button
            type="button"
            disabled={isProbing}
            onClick={runBurst}
            className="px-3.5 py-2 text-xs font-medium bg-white border border-[#DCDCDC] hover:border-[#171717] disabled:opacity-50 text-[#171717] rounded-xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RefreshCw className="w-3 h-3 text-[#1B4332]" />
            <span>Run 5x Burst</span>
          </button>

          <label className="inline-flex items-center gap-2 px-3 py-2 bg-[#F8F8F7] border border-[#DCDCDC] rounded-xs cursor-pointer font-mono text-[11px] text-[#171717]">
            <input
              type="checkbox"
              checked={autoPoll}
              onChange={(e) => setAutoPoll(e.target.checked)}
              className="accent-[#1B4332]"
            />
            <span>Auto-Poll (2s)</span>
          </label>

          <button
            type="button"
            onClick={() => setSamples([])}
            className="p-2 text-[#666666] hover:text-red-700 border border-[#DCDCDC] rounded-xs"
            title="Clear measured samples"
            aria-label="Clear measured samples"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Measured RTT Distribution Bars */}
      <div className="bg-white border border-[#E5E5E0] p-4 rounded-xs">
        <div className="flex items-center justify-between mb-3 text-xs">
          <div className="flex items-center gap-2 font-medium text-[#171717]">
            <Activity className="w-3.5 h-3.5 text-[#1B4332]" />
            <span>Real Round-Trip Latency History ({samples.length} measured probes)</span>
          </div>
          <span className="font-mono text-[11px] text-[#666666]">
            Peak: {maxChartHeight.toFixed(1)} ms
          </span>
        </div>

        {samples.length === 0 ? (
          <div className="h-32 flex items-center justify-center border border-dashed border-[#DCDCDC] text-xs font-mono text-[#666666]">
            No samples recorded yet. Click &quot;Run Live Probe&quot; to measure actual latency.
          </div>
        ) : (
          <div className="h-36 flex items-end gap-1.5 pt-4 border-b border-[#E5E5E0]">
            {samples.map((s) => {
              const pct = Math.min(100, Math.round((s.durationMs / maxChartHeight) * 100));
              const isSlow = s.durationMs > 250 || s.statusLabel === 'ERR';

              return (
                <div
                  key={s.id}
                  className="flex-1 h-full flex flex-col justify-end items-center group relative"
                  title={`${s.target} · ${s.durationMs}ms (${s.statusLabel}) at ${s.timestamp}`}
                >
                  <div
                    className={`w-full transition-all duration-150 ${
                      isSlow ? 'bg-red-700/80' : 'bg-[#1B4332]/80'
                    }`}
                    style={{ height: `${Math.max(8, pct)}%` }}
                  />
                </div>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between pt-2 text-[11px] font-mono text-[#666666]">
          <span>Oldest Probe</span>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#1B4332]/80 inline-block" /> Healthy (&le;250ms)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-red-700/80 inline-block" /> Slow / Error (&gt;250ms)
            </span>
          </div>
          <span>Latest</span>
        </div>
      </div>

      {/* Real Browser Navigation Timing Strip */}
      {navTiming && (
        <div className="bg-[#F8F8F7] border border-[#E5E5E0] p-3.5 rounded-xs text-xs">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#666666] mb-2">
            <Globe className="w-3.5 h-3.5 text-[#1B4332]" />
            <span>Current Page Session · Browser PerformanceNavigationTiming</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono text-[11px]">
            <div>
              <span className="text-[#777777] block text-[10px]">DNS Lookup</span>
              <span className="font-semibold text-[#171717] tabular-nums">{navTiming.dnsMs} ms</span>
            </div>
            <div>
              <span className="text-[#777777] block text-[10px]">TCP Connect</span>
              <span className="font-semibold text-[#171717] tabular-nums">{navTiming.tcpMs} ms</span>
            </div>
            <div>
              <span className="text-[#777777] block text-[10px]">TTFB</span>
              <span className="font-semibold text-[#171717] tabular-nums">{navTiming.ttfbMs} ms</span>
            </div>
            <div>
              <span className="text-[#777777] block text-[10px]">DOM Interactive</span>
              <span className="font-semibold text-[#171717] tabular-nums">
                {navTiming.domInteractiveMs} ms
              </span>
            </div>
            <div>
              <span className="text-[#777777] block text-[10px]">Transfer Payload</span>
              <span className="font-semibold text-[#171717] tabular-nums">
                {navTiming.transferSizeKb} KB
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
