import React from 'react';
import {
  X,
  Activity,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore.js';

export function TelemetryModal() {
  const isTelemetryOpen = useOfficeStore((state) => state.isTelemetryOpen);
  const setTelemetryOpen = useOfficeStore((state) => state.setTelemetryOpen);
  const telemetry = useOfficeStore((state) => state.telemetry);

  if (!isTelemetryOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-4xl max-h-[85vh] rounded-xl pro-panel border border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-slate-100 tracking-tight">
                OpenInference & OpenTelemetry (OTel) APM
              </h2>
              <p className="text-xs text-slate-400">
                Semantic tracing for LangGraph multi-agent execution spans (AGENT, LLM, TOOL)
              </p>
            </div>
          </div>

          <button
            onClick={() => setTelemetryOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Overview Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-950/50 border-b border-slate-800 text-xs font-mono">
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-slate-500 text-[10px] block mb-1">PROMPT TOKENS</span>
            <span className="text-base font-bold text-slate-200">
              {(telemetry.promptTokens / 1000).toFixed(1)}k
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-slate-500 text-[10px] block mb-1">COMPLETION TOKENS</span>
            <span className="text-base font-bold text-slate-200">
              {(telemetry.completionTokens / 1000).toFixed(1)}k
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-slate-500 text-[10px] block mb-1">ACCUMULATED COST</span>
            <span className="text-base font-bold text-emerald-400">
              ${telemetry.totalCostUsd.toFixed(3)}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-slate-500 text-[10px] block mb-1">P95 LATENCY</span>
            <span className="text-base font-bold text-amber-400">
              {telemetry.p95LatencyMs} ms
            </span>
          </div>
        </div>

        {/* Spans Waterfall List */}
        <div className="flex-1 p-4 overflow-y-auto space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 pb-2 border-b border-slate-800/80 font-mono">
            <span>SEMANTIC SPAN (OpenInference)</span>
            <span>DURATION / TOKENS</span>
          </div>

          {telemetry.recentSpans && telemetry.recentSpans.length > 0 ? (
            telemetry.recentSpans.map((span) => (
              <div
                key={span.spanId}
                className="p-2.5 rounded-lg bg-slate-900/40 border border-slate-800 hover:border-slate-700 transition-colors text-xs"
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase ${
                        span.spanType === 'LLM'
                          ? 'bg-sky-950 text-sky-400 border border-sky-800'
                          : span.spanType === 'TOOL'
                          ? 'bg-amber-950 text-amber-400 border border-amber-800'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {span.spanType}
                    </span>
                    <span className="font-medium text-slate-200">{span.name}</span>
                    <span className="text-[11px] text-slate-400">by {span.agentName}</span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-amber-400">{span.durationMs || 320} ms</span>
                    {span.status === 'OK' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                    )}
                  </div>
                </div>

                {/* Waterfall Visual Duration Bar */}
                <div className="w-full h-1 rounded-full bg-slate-800 overflow-hidden my-1.5">
                  <div
                    className="h-full rounded-full bg-sky-500"
                    style={{
                      width: `${Math.min(100, Math.max(15, ((span.durationMs || 300) / 1000) * 100))}%`
                    }}
                  />
                </div>

                {/* Attributes Pill */}
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-400">
                  {span.attributes['llm.model_name'] && (
                    <span className="bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                      model: {span.attributes['llm.model_name']}
                    </span>
                  )}
                  {span.attributes['llm.token_count.total'] && (
                    <span className="bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 text-slate-300">
                      tokens: {span.attributes['llm.token_count.total']}
                    </span>
                  )}
                  {span.attributes['security.sandbox_audit'] && (
                    <span className="bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 text-emerald-400">
                      {span.attributes['security.sandbox_audit']}
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-slate-500 text-xs">
              Execute a workflow or task to record OpenInference OTel spans.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
