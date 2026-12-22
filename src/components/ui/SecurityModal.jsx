import React from 'react';
import {
  X,
  Shield,
  ShieldCheck,
  Unlock,
  AlertTriangle
} from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore.js';

export function SecurityModal() {
  const isSecurityOpen = useOfficeStore((state) => state.isSecurityOpen);
  const setSecurityOpen = useOfficeStore((state) => state.setSecurityOpen);
  const security = useOfficeStore((state) => state.security);
  const agents = useOfficeStore((state) => state.agents);

  if (!isSecurityOpen) return null;

  const handleReleaseQuarantine = (agentId) => {
    fetch(`/api/agents/${agentId}/release-quarantine`, {
      method: 'POST'
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-3xl max-h-[85vh] rounded-xl pro-panel border border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-rose-400">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-slate-100 tracking-tight">
                OWASP Agentic Security Center
              </h2>
              <p className="text-xs text-slate-400">
                Sandboxed execution boundaries, egress deny-by-default, and prompt injection defense
              </p>
            </div>
          </div>

          <button
            onClick={() => setSecurityOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Indicators Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-slate-950/50 border-b border-slate-800 text-xs">
          {/* ASI05 */}
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono font-semibold text-slate-200">ASI05: CODE EXEC</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Micro-container sandbox with <strong className="text-slate-200">deny-by-default egress</strong>.
            </p>
          </div>

          {/* ASI01 */}
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono font-semibold text-slate-200">ASI01: INJECTION</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              AST payload sanitizer intercepts indirect injection attacks.
            </p>
          </div>

          {/* ASI07 */}
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono font-semibold text-slate-200">ASI07: INTER-AGENT</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Cryptographic capability tokens verify delegation privileges.
            </p>
          </div>
        </div>

        {/* Quarantined Agents Section */}
        {security.quarantinedAgents && security.quarantinedAgents.length > 0 && (
          <div className="p-4 bg-rose-950/20 border-b border-rose-900/40">
            <h3 className="text-xs font-semibold text-rose-400 mb-2 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              QUARANTINED AGENTS ({security.quarantinedAgents.length})
            </h3>
            <div className="space-y-2">
              {security.quarantinedAgents.map((agentId) => {
                const quarantinedAgent = agents.find((a) => a.id === agentId);
                return (
                  <div
                    key={agentId}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-rose-950/40 border border-rose-800 text-xs"
                  >
                    <div>
                      <strong className="text-rose-200">
                        {quarantinedAgent ? quarantinedAgent.name : agentId}
                      </strong>
                      <span className="text-[11px] text-rose-400/80 block">
                        Tool execution halted. Network egress severed.
                      </span>
                    </div>
                    <button
                      onClick={() => handleReleaseQuarantine(agentId)}
                      className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs flex items-center gap-1 shadow-sm"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      Release
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Security Audit Events */}
        <div className="flex-1 p-4 overflow-y-auto space-y-2">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 font-mono">
            Audit Trail & Event Log
          </h3>

          {security.recentEvents && security.recentEvents.length > 0 ? (
            security.recentEvents.map((evt) => (
              <div
                key={evt.id}
                className="p-2.5 rounded-lg bg-slate-900/40 border border-slate-800 text-xs"
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold ${
                        evt.severity === 'CRITICAL'
                          ? 'bg-rose-950 text-rose-400 border border-rose-800'
                          : evt.severity === 'HIGH'
                          ? 'bg-amber-950 text-amber-400 border border-amber-800'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {evt.category}
                    </span>
                    <span className="text-slate-200">{evt.description}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">
                    {new Date(evt.timestamp).toLocaleTimeString('id-ID', { hour12: false })}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-slate-500 text-xs">
              Zero unauthorized anomalies recorded. All sandboxes secure.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
