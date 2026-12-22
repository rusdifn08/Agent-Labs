/**
 * FireEmployeeModal.jsx
 * Modal dialog for firing/terminating an employee agent
 * Shows confirmation dialog with employee details before termination
 * Appears when owner clicks on an agent in walk mode or top-down monitoring mode
 */
import React, { useState } from 'react';
import {
  AlertTriangle,
  X,
  UserMinus,
  ShieldAlert,
  Clock,
  DollarSign,
  Bot,
  Loader2
} from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore.js';
import { fireEmployee } from '../3d/AgentBehaviorSystem.jsx';

export function FireEmployeeModal() {
  const fireTargetId = useOfficeStore((state) => state.fireTargetId);
  const setFireTargetId = useOfficeStore((state) => state.setFireTargetId);
  const agents = useOfficeStore((state) => state.agents);
  const firedAgents = useOfficeStore((state) => state.firedAgents || []);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFired, setIsFired] = useState(false);

  if (!fireTargetId) return null;

  const agent = agents.find((a) => a.id === fireTargetId);
  if (!agent) return null;

  const alreadyFired = firedAgents.includes(agent.id);

  const handleFire = () => {
    setIsProcessing(true);
    setTimeout(() => {
      fireEmployee(agent.id, useOfficeStore);
      setIsProcessing(false);
      setIsFired(true);
      setTimeout(() => {
        setIsFired(false);
        setFireTargetId(null);
      }, 2000);
    }, 1500);
  };

  const handleClose = () => {
    setIsFired(false);
    setFireTargetId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md mx-4 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-rose-950/80 to-slate-900 border-b border-rose-900/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-950/80 border border-rose-800 flex items-center justify-center">
              <UserMinus className="w-5 h-5 text-rose-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-rose-100">Terminate Employee</h2>
              <p className="text-xs text-rose-400/80">Management Action — Irreversible</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Agent Card */}
        <div className="p-5 space-y-4">
          {/* Agent Info */}
          <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-800/70 border border-slate-700">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center font-bold text-xl shadow-md"
              style={{ backgroundColor: `${agent.color}22`, border: `2px solid ${agent.color}66` }}
            >
              <Bot className="w-7 h-7" style={{ color: agent.color }} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-white text-sm">{agent.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{agent.role}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <span
                  className="text-[10px] font-mono px-2 py-0.5 rounded-full border"
                  style={{ borderColor: agent.color + '66', color: agent.color, backgroundColor: agent.color + '15' }}
                >
                  {agent.callsign}
                </span>
                <span className="text-[10px] font-mono text-slate-500">{agent.divisionName}</span>
              </div>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-center">
              <div className="text-[10px] text-slate-500 uppercase font-mono mb-1">Tokens Used</div>
              <div className="text-sm font-semibold text-slate-200 font-mono">
                {((agent.metrics?.totalTokens || 0) / 1000).toFixed(0)}k
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-center">
              <div className="text-[10px] text-slate-500 uppercase font-mono mb-1">Total Cost</div>
              <div className="text-sm font-semibold text-emerald-400 font-mono">
                ${agent.metrics?.totalCostUsd?.toFixed(2) || '0.00'}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-center">
              <div className="text-[10px] text-slate-500 uppercase font-mono mb-1">Latency</div>
              <div className="text-sm font-semibold text-amber-400 font-mono">
                {agent.metrics?.avgLatencyMs || 0}ms
              </div>
            </div>
          </div>

          {/* Warning */}
          {!isFired && !alreadyFired && (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-rose-950/40 border border-rose-900/50 text-xs">
              <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <div className="text-rose-300/90 leading-relaxed">
                <strong>Warning:</strong> This action will immediately terminate{' '}
                <strong>{agent.name}</strong> from their position. The agent will walk out of the
                office and can no longer perform any tasks. This action cannot be undone.
              </div>
            </div>
          )}

          {/* Already fired notice */}
          {alreadyFired && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/60 border border-slate-700 text-xs text-slate-400">
              <ShieldAlert className="w-4 h-4 text-slate-500 flex-shrink-0" />
              <span>This employee has already been terminated.</span>
            </div>
          )}

          {/* Success Message */}
          {isFired && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-950/60 border border-rose-800 animate-in fade-in duration-300">
              <div className="w-8 h-8 rounded-full bg-rose-900 flex items-center justify-center">
                <UserMinus className="w-4 h-4 text-rose-300" />
              </div>
              <div>
                <p className="text-sm font-bold text-rose-200">{agent.name} has been terminated</p>
                <p className="text-xs text-rose-400 mt-0.5">They are walking out of the office now...</p>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/80 flex gap-3">
          <button
            onClick={handleClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium border border-slate-700 transition-colors"
          >
            Cancel
          </button>
          {!alreadyFired && !isFired && (
            <button
              onClick={handleFire}
              disabled={isProcessing}
              className="flex-1 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-sm font-bold border border-rose-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <UserMinus className="w-4 h-4" />
                  Fire Employee
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
