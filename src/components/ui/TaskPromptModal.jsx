import React, { useState } from 'react';
import { X, Terminal, Send } from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore.js';

export function TaskPromptModal({ socket }) {
  const isCustomTaskOpen = useOfficeStore((state) => state.isCustomTaskOpen);
  const setCustomTaskOpen = useOfficeStore((state) => state.setCustomTaskOpen);
  const [promptText, setPromptText] = useState('');

  if (!isCustomTaskOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!promptText.trim()) return;

    if (socket) {
      socket.emit('submit:custom_task', promptText);
    } else {
      fetch('/api/tasks/custom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText })
      });
    }

    setPromptText('');
    setCustomTaskOpen(false);
  };

  const samplePrompts = [
    'Refactor Postgres connection pool to prevent idle connection leaks under 10k RPS load',
    'Execute comprehensive OWASP security audit against new API gateway plugins',
    'Synthesize marketing copy for LangGraph 3D multi-agent autonomous monitoring platform',
    'Write Vitest integration test suite for OAuth2 token refresh and rate limit headers'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-xl rounded-xl pro-panel border border-slate-800 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-sky-400" />
            <h2 className="font-bold text-sm text-slate-100">
              Dispatch Multi-Agent Task
            </h2>
          </div>
          <button
            onClick={() => setCustomTaskOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3 font-sans">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Task Directive for LangGraph Supervisor:
            </label>
            <textarea
              rows={3}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="e.g. Implement rate limiting on auth endpoints, write unit tests, and audit security egress..."
              className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700/80 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-sky-500 transition-colors resize-none"
              autoFocus
            />
          </div>

          {/* Quick Pre-filled Suggestions */}
          <div>
            <span className="text-[11px] font-medium text-slate-400 block mb-1">
              Suggested Scenarios:
            </span>
            <div className="space-y-1">
              {samplePrompts.map((sample, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPromptText(sample)}
                  className="w-full text-left p-2 rounded bg-slate-900/40 hover:bg-slate-900 border border-slate-800/80 text-[11px] text-slate-300 hover:text-slate-100 transition-colors truncate font-sans"
                >
                  "{sample}"
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setCustomTaskOpen(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!promptText.trim()}
              className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 disabled:opacity-50 transition-colors"
            >
              <Send className="w-3 h-3" />
              Dispatch to Graph
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
