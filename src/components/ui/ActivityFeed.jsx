import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Terminal,
  Clock,
  CheckCircle2,
  AlertCircle,
  Filter,
  Wrench,
  Bot,
  Search,
  Volume2,
  VolumeX,
  Download,
  Copy,
  Check,
  ShieldAlert,
  Maximize2,
  Minimize2,
  Sparkles,
  ArrowDown
} from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore.js';
import { audioSystem } from '../../utils/audioSystem.js';

export function ActivityFeed() {
  const [isOpen, setIsOpen] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [filterLevel, setFilterLevel] = useState('ALL');
  const [divisionFilter, setDivisionFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const scrollContainerRef = useRef(null);
  const isUserScrolledUp = useRef(false);

  const activityLogs = useOfficeStore((state) => state.activityLogs);
  const agents = useOfficeStore((state) => state.agents);
  const selectAgent = useOfficeStore((state) => state.selectAgent);
  const isAudioNotificationEnabled = useOfficeStore((state) => state.isAudioNotificationEnabled);
  const toggleAudioNotifications = useOfficeStore((state) => state.toggleAudioNotifications);

  // Play audio notification when new logs arrive
  const prevLogsLength = useRef(activityLogs.length);
  useEffect(() => {
    if (activityLogs.length > prevLogsLength.current) {
      const latest = activityLogs[0];
      if (isAudioNotificationEnabled && latest) {
        if (latest.level === 'WARNING') audioSystem.playNotification('warning');
        else if (latest.level === 'SUCCESS') audioSystem.playNotification('success');
        else if (latest.level === 'TOOL') audioSystem.playNotification('tool');
      }

      if (isUserScrolledUp.current) {
        setUnreadCount((prev) => prev + (activityLogs.length - prevLogsLength.current));
      } else {
        // Auto scroll to top
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    }
    prevLogsLength.current = activityLogs.length;
  }, [activityLogs, isAudioNotificationEnabled]);

  // Filtered & Searched Logs
  const filteredLogs = useMemo(() => {
    return activityLogs.filter((log) => {
      // 1. Level Filter
      if (filterLevel === 'TOOL' && log.level !== 'TOOL') return false;
      if (filterLevel === 'SUCCESS' && log.level !== 'SUCCESS') return false;
      if (filterLevel === 'WARNING' && log.level !== 'WARNING') return false;
      if (filterLevel === 'SECURITY' && !log.level?.includes('SEC') && !log.message?.toLowerCase().includes('security') && !log.message?.toLowerCase().includes('owasp')) return false;

      // 2. Division Filter
      if (divisionFilter !== 'ALL') {
        const agent = log.agentId ? agents.find((a) => a.id === log.agentId) : null;
        if (!agent || agent.divisionId !== divisionFilter) return false;
      }

      // 3. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesMsg = log.message?.toLowerCase().includes(q);
        const matchesSrc = log.source?.toLowerCase().includes(q);
        const matchesTool = log.tool?.toLowerCase().includes(q);
        if (!matchesMsg && !matchesSrc && !matchesTool) return false;
      }

      return true;
    });
  }, [activityLogs, filterLevel, divisionFilter, searchQuery, agents]);

  // Handle user scrolling
  const handleScroll = (e) => {
    const { scrollTop } = e.currentTarget;
    if (scrollTop > 40) {
      isUserScrolledUp.current = true;
    } else {
      isUserScrolledUp.current = false;
      setUnreadCount(0);
    }
  };

  const scrollToLatest = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      isUserScrolledUp.current = false;
      setUnreadCount(0);
    }
  };

  // Copy CLI snippet
  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    audioSystem.playUiClick(800);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // Export logs to JSON
  const handleExportLogs = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(activityLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `agent_workspace_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    audioSystem.playUiClick(700);
  };

  return (
    <div
      className={`absolute bottom-3 left-3 z-20 transition-all duration-300 flex flex-col select-none ${
        isOpen
          ? isExpanded
            ? 'w-[520px] max-w-[94vw] h-[640px] max-h-[82vh]'
            : 'w-80 sm:w-96 h-[480px] max-h-[75vh]'
          : 'w-10 h-10'
      }`}
    >
      {/* Collapsed State Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="w-10 h-10 rounded-xl pro-panel border border-slate-700/80 shadow-2xl flex items-center justify-center text-sky-400 hover:text-white transition-all hover:scale-105 cursor-pointer"
          title="Open Live Activity Stream"
        >
          <Terminal className="w-4 h-4" />
        </button>
      )}

      {/* Expanded Activity Drawer */}
      {isOpen && (
        <div className="flex flex-col w-full h-full rounded-2xl pro-panel border border-slate-800/90 shadow-2xl overflow-hidden backdrop-blur-2xl">
          {/* 1. Header Bar */}
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-800/80 bg-slate-900/90">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-sky-950/80 border border-sky-800/60 flex items-center justify-center text-sky-400">
                <Terminal className="w-3.5 h-3.5" />
              </div>
              <h2 className="font-bold text-xs tracking-wider uppercase text-slate-100 font-sans">
                Activity Stream
              </h2>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700 font-semibold">
                {filteredLogs.length}
              </span>

              {/* Live sync pulse badge */}
              <div className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 ml-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="hidden sm:inline">LIVE</span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {/* Sound Toggle */}
              <button
                onClick={() => {
                  toggleAudioNotifications();
                  audioSystem.playUiClick(600);
                }}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  isAudioNotificationEnabled
                    ? 'text-sky-400 hover:bg-slate-800'
                    : 'text-slate-500 hover:bg-slate-800'
                }`}
                title={isAudioNotificationEnabled ? 'Mute Sound Notifications' : 'Enable Sound Notifications'}
              >
                {isAudioNotificationEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>

              {/* Export JSON */}
              <button
                onClick={handleExportLogs}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                title="Export Logs as JSON"
              >
                <Download className="w-3.5 h-3.5" />
              </button>

              {/* Expand / Minimize */}
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                title={isExpanded ? 'Standard Width' : 'Expand Stream View'}
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>

              {/* Collapse Drawer */}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                title="Collapse Drawer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 2. Search & Filter Bar */}
          <div className="px-3 py-2 border-b border-slate-800/80 bg-slate-950/70 flex flex-col gap-2">
            {/* Live Search Input */}
            <div className="relative flex items-center">
              <Search className="absolute left-2.5 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
              <input
                type="text"
                placeholder="Search logs, agents, commands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500/60 font-sans"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 text-slate-500 hover:text-slate-300 text-xs cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Level Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none text-[10px]">
              <Filter className="w-3 h-3 text-slate-500 mr-0.5 flex-shrink-0" />
              {[
                { id: 'ALL', label: 'ALL' },
                { id: 'TOOL', label: 'TOOLS' },
                { id: 'SUCCESS', label: 'SUCCESS' },
                { id: 'WARNING', label: 'WARN' },
                { id: 'SECURITY', label: 'SEC' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setFilterLevel(tab.id);
                    audioSystem.playUiClick(650);
                  }}
                  className={`px-2 py-0.5 rounded-md font-mono font-medium transition-all whitespace-nowrap cursor-pointer ${
                    filterLevel === tab.id
                      ? 'bg-sky-950 text-sky-300 border border-sky-800/80 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Logs Scrollable List */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex-1 p-2.5 overflow-y-auto space-y-2 font-sans relative"
          >
            {/* Scroll-to-latest button when scrolled up */}
            {isUserScrolledUp.current && unreadCount > 0 && (
              <button
                onClick={scrollToLatest}
                className="sticky top-2 z-10 mx-auto flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-mono font-bold shadow-lg animate-bounce cursor-pointer"
              >
                <ArrowDown className="w-3 h-3" />
                <span>{unreadCount} New Activity</span>
              </button>
            )}

            {filteredLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 text-xs py-10">
                <Clock className="w-6 h-6 mb-2 opacity-40 text-sky-400" />
                <span>No logs match current filter</span>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="mt-2 text-sky-400 hover:underline text-[11px]"
                  >
                    Clear search query
                  </button>
                )}
              </div>
            ) : (
              filteredLogs.map((log) => {
                const agent = log.agentId ? agents.find((a) => a.id === log.agentId) : null;
                const isSecurity = log.level?.includes('SEC') || log.message?.toLowerCase().includes('security') || log.message?.toLowerCase().includes('blocked');

                return (
                  <div
                    key={log.id}
                    className={`p-2.5 rounded-xl border text-xs transition-all ${
                      isSecurity
                        ? 'bg-rose-950/25 border-rose-900/60 text-rose-200 shadow-sm shadow-rose-950/20'
                        : log.level === 'WARNING'
                        ? 'bg-amber-950/25 border-amber-900/60 text-amber-200'
                        : log.level === 'SUCCESS'
                        ? 'bg-emerald-950/25 border-emerald-900/60 text-emerald-200'
                        : log.level === 'TOOL'
                        ? 'bg-slate-900/85 border-slate-800 text-slate-200 hover:border-slate-700'
                        : 'bg-slate-900/50 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {/* Log Header: Agent / Source + Timestamp */}
                    <div className="flex items-center justify-between mb-1.5 text-[10px]">
                      <div className="flex items-center gap-1.5 font-semibold">
                        {isSecurity ? (
                          <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                        ) : log.level === 'WARNING' ? (
                          <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                        ) : log.level === 'SUCCESS' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : log.level === 'TOOL' ? (
                          <Wrench className="w-3.5 h-3.5 text-sky-400" />
                        ) : (
                          <Bot className="w-3.5 h-3.5 text-sky-400" />
                        )}

                        {/* Clickable Agent Chip */}
                        <button
                          onClick={() => {
                            if (log.agentId) {
                              selectAgent(log.agentId);
                              audioSystem.playUiClick(700);
                            }
                          }}
                          className={`font-mono transition-opacity hover:opacity-80 cursor-pointer ${
                            log.agentId ? 'underline underline-offset-2' : ''
                          }`}
                          style={{ color: agent ? agent.color : '#cbd5e1' }}
                          title={log.agentId ? `Inspect ${agent?.name || log.source}` : ''}
                        >
                          {log.source}
                        </button>
                      </div>

                      <span className="font-mono text-slate-500 text-[10px]">
                        {log.timestamp}
                      </span>
                    </div>

                    {/* Message Body */}
                    <p className="text-[11px] leading-relaxed text-slate-200 break-words font-sans">
                      {log.message}
                    </p>

                    {/* Syntax-Highlighted Code / CLI Block */}
                    {log.tool && (
                      <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-sky-300 bg-slate-950/90 px-2.5 py-1.5 rounded-lg border border-slate-800/90 group">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="text-amber-400 font-bold">&gt;_</span>
                          <span className="truncate">{log.tool}</span>
                        </div>

                        <button
                          onClick={() => handleCopy(log.tool, log.id)}
                          className="opacity-60 group-hover:opacity-100 p-1 hover:text-white transition-opacity cursor-pointer ml-1"
                          title="Copy command to clipboard"
                        >
                          {copiedId === log.id ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3 text-slate-400" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
