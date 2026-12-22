import React, { useState } from 'react';
import {
  X,
  Bot,
  Cpu,
  Brain,
  Wrench,
  Pause,
  Play,
  Send,
  ShieldAlert,
  ShieldCheck,
  HardDrive
} from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore.js';

export function AgentInspector({ socket }) {
  const selectedAgentId = useOfficeStore((state) => state.selectedAgentId);
  const selectAgent = useOfficeStore((state) => state.selectAgent);
  const agents = useOfficeStore((state) => state.agents);
  const updateAgentData = useOfficeStore((state) => state.updateAgentData);

  const [promptInput, setPromptInput] = useState('');

  const agent = agents.find((a) => a.id === selectedAgentId);

  if (!agent) return null;

  const handlePauseToggle = () => {
    if (agent.isPaused) {
      if (socket) socket.emit('agent:action_resume', agent.id);
      updateAgentData(agent.id, { isPaused: false, statusMessage: 'Resumed by operator' });
    } else {
      if (socket) socket.emit('agent:action_pause', agent.id);
      updateAgentData(agent.id, { isPaused: true, status: 'IDLE', statusMessage: 'Paused by operator' });
    }
  };

  const handleSendPrompt = (e) => {
    e.preventDefault();
    if (!promptInput.trim()) return;

    if (socket) {
      socket.emit('agent:action_prompt', { agentId: agent.id, prompt: promptInput });
    } else {
      fetch(`/api/agents/${agent.id}/prompt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptInput })
      });
    }

    setPromptInput('');
  };

  const handleQuarantine = () => {
    fetch(`/api/agents/${agent.id}/quarantine`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'Operator manual lockdown' })
    });
  };

  const contextPercent = Math.min(100, Math.round((agent.contextTokensUsed / agent.contextWindowMax) * 100));

  return (
    <aside className="absolute top-18 bottom-3 right-3 z-20 w-88 sm:w-96 rounded-xl pro-panel border border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-4 border-b border-slate-800/80 bg-slate-900/90 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white shadow-sm"
            style={{ backgroundColor: `${agent.color}22`, border: `1px solid ${agent.color}88` }}
          >
            <Bot className="w-5 h-5" style={{ color: agent.color }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-sm text-slate-100 tracking-tight">{agent.name}</h2>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                {agent.callsign}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans">{agent.role}</p>
          </div>
        </div>

        <button
          onClick={() => selectAgent(null)}
          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          title="Close Inspector"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 font-sans">
        {/* Status Pill & Model Spec */}
        <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: agent.color, boxShadow: `0 0 6px ${agent.color}` }}
            />
            <span className="font-medium text-slate-200 font-mono text-[11px]">{agent.status}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            <Cpu className="w-3 h-3 text-sky-400" />
            <span>{agent.model}</span>
          </div>
        </div>

        {/* Live Thought Stream */}
        <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300 mb-2">
            <Brain className="w-3.5 h-3.5 text-sky-400" />
            <span>Reasoning Stream (Scratchpad)</span>
          </div>
          <div className="p-2.5 rounded bg-slate-900/90 border border-slate-850 font-mono text-[11px] text-slate-300 leading-relaxed min-h-[60px] break-words">
            {agent.thoughtStream || 'Awaiting next reasoning cycle...'}
            <span className="terminal-cursor" />
          </div>
        </div>

        {/* Context Window & VRAM Gauges */}
        <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800 space-y-2">
          <div>
            <div className="flex justify-between text-[11px] font-mono mb-1">
              <span className="text-slate-400 flex items-center gap-1">
                <HardDrive className="w-3 h-3 text-slate-400" />
                Context Window
              </span>
              <span className="text-slate-300 font-medium">
                {(agent.contextTokensUsed / 1000).toFixed(1)}k / {(agent.contextWindowMax / 1000).toFixed(0)}k ({contextPercent}%)
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${contextPercent}%`,
                  backgroundColor: contextPercent > 80 ? '#ef4444' : agent.color
                }}
              />
            </div>
          </div>

          <div className="flex justify-between items-center text-[11px] font-mono pt-1.5 border-t border-slate-800/80">
            <span className="text-slate-400">VRAM Budget</span>
            <span className="text-emerald-400 font-medium">{agent.vramMbUsed} MB &lt; 300MB</span>
          </div>
        </div>

        {/* Recent Tool Executions */}
        <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-300 mb-2">
            <span className="flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-amber-400" />
              Tool Audits (Sandbox Isolation)
            </span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          </div>

          <div className="space-y-1.5">
            {agent.recentTools && agent.recentTools.length > 0 ? (
              agent.recentTools.map((tool, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-1.5 rounded bg-slate-950/70 border border-slate-850 text-[10px] font-mono"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="text-emerald-400">✓</span>
                    <span className="text-slate-200 truncate">{tool.name}</span>
                  </div>
                  <span className="text-slate-500 ml-2">{tool.time}</span>
                </div>
              ))
            ) : (
              <span className="text-[11px] text-slate-500">No tool executions recorded.</span>
            )}
          </div>
        </div>

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-[10px] text-slate-500 block">TOKENS</span>
            <span className="font-semibold text-slate-200">
              {((agent.metrics?.totalTokens || 0) / 1000).toFixed(0)}k
            </span>
          </div>
          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-[10px] text-slate-500 block">LATENCY</span>
            <span className="font-semibold text-amber-400">{agent.metrics?.avgLatencyMs || 320}ms</span>
          </div>
          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-[10px] text-slate-500 block">COST</span>
            <span className="font-semibold text-emerald-400">
              ${agent.metrics?.totalCostUsd?.toFixed(2) || '0.00'}
            </span>
          </div>
        </div>
      </div>

      {/* Human-in-the-Loop (HITL) Action Footer */}
      <div className="p-3 border-t border-slate-800 bg-slate-900/90 space-y-2">
        <form onSubmit={handleSendPrompt} className="flex gap-2">
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder={`Instruct ${agent.name.split(' ')[0]}...`}
            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700/80 text-xs text-white placeholder-slate-500 font-sans focus:outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors"
          >
            <Send className="w-3 h-3" />
          </button>
        </form>

        <div className="flex gap-2">
          <button
            onClick={handlePauseToggle}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              agent.isPaused
                ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800 hover:bg-emerald-900/50'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            {agent.isPaused ? (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                Resume Agent
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                Pause Agent
              </>
            )}
          </button>

          <button
            onClick={handleQuarantine}
            className="px-3 py-1.5 rounded-lg bg-rose-950/40 text-rose-300 border border-rose-800/60 hover:bg-rose-900/50 text-xs font-medium flex items-center gap-1 transition-colors"
            title="Emergency OWASP Sandbox Quarantine"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">Quarantine</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
