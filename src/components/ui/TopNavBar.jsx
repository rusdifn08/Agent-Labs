import React from 'react';
import {
  Activity,
  Shield,
  Play,
  Terminal,
  Cpu,
  Route,
  Sparkles,
  AlertTriangle,
  Building2,
  Footprints,
  Volume2,
  VolumeX,
  Map,
  Layers,
  Box
} from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore.js';
import { audioSystem } from '../../utils/audioSystem.js';

export function TopNavBar({ socket }) {
  const isConnected = useOfficeStore((state) => state.isConnected);
  const telemetry = useOfficeStore((state) => state.telemetry);
  const activeWorkflow = useOfficeStore((state) => state.activeWorkflow);
  const cameraPreset = useOfficeStore((state) => state.cameraPreset);
  const setCameraPreset = useOfficeStore((state) => state.setCameraPreset);
  const isOwnerWalkMode = useOfficeStore((state) => state.isOwnerWalkMode);
  const toggleOwnerWalkMode = useOfficeStore((state) => state.toggleOwnerWalkMode);
  const showPathTrails = useOfficeStore((state) => state.showPathTrails);
  const togglePathTrails = useOfficeStore((state) => state.togglePathTrails);
  const showMiniMap = useOfficeStore((state) => state.showMiniMap);
  const toggleMiniMap = useOfficeStore((state) => state.toggleMiniMap);
  const isMuted = useOfficeStore((state) => state.isMuted);
  const toggleMute = useOfficeStore((state) => state.toggleMute);
  const setTelemetryOpen = useOfficeStore((state) => state.setTelemetryOpen);
  const setSecurityOpen = useOfficeStore((state) => state.setSecurityOpen);
  const setCustomTaskOpen = useOfficeStore((state) => state.setCustomTaskOpen);
  const agents = useOfficeStore((state) => state.agents);

  const activeAgentsCount = agents.filter(a => a.status !== 'IDLE').length;

  const triggerScenario = (type) => {
    audioSystem.playUiClick(750);
    if (socket) {
      socket.emit('trigger:scenario', type);
    } else {
      fetch(`/api/scenarios/${type}`, { method: 'POST' });
    }
  };

  const handleMuteToggle = () => {
    toggleMute();
    audioSystem.setMuted(!isMuted);
  };

  return (
    <header className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-slate-800 shadow-2xl select-none">
      {/* Brand & Connection Status */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-md shadow-sky-500/20">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm tracking-wide text-white font-sans">
              AGENT WORKSPACE
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-950/80 text-sky-300 border border-sky-800/60 font-semibold">
              5 Divisions • 16 Autonomous Agents
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400 font-sans">
            <span className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-rose-500 animate-pulse'}`} />
              <span className={isConnected ? 'text-slate-300 font-medium' : 'text-rose-400'}>
                {isConnected ? 'Real-Time Sync' : 'Connecting...'}
              </span>
            </span>
            <span className="text-slate-600">•</span>
            <span>
              <strong className="text-slate-200">{activeAgentsCount}</strong> of {agents.length} Active
            </span>
          </div>
        </div>
      </div>

      {/* Active Workflow Running Indicator */}
      {activeWorkflow && activeWorkflow.status === 'RUNNING' && (
        <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-950/60 border border-sky-800/80 text-xs text-sky-300 shadow-sm">
          <Cpu className="w-3.5 h-3.5 text-sky-400 animate-spin" />
          <span className="font-mono text-[11px] max-w-[260px] truncate">
            {activeWorkflow.name}
          </span>
        </div>
      )}

      {/* Center: Mode & Camera Preset Switcher */}
      <div className="flex items-center gap-1 p-1 bg-slate-950/90 rounded-xl border border-slate-800 text-xs shadow-inner">
        {/* Walk Mode Toggle */}
        <button
          onClick={() => {
            toggleOwnerWalkMode();
            audioSystem.playUiClick(800);
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            isOwnerWalkMode
              ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
              : 'text-sky-400 hover:text-white hover:bg-slate-850'
          }`}
          title="Toggle WASD 3D Game Walk Mode"
        >
          <Footprints className="w-3.5 h-3.5" />
          <span>{isOwnerWalkMode ? 'In Walk Mode' : 'Walk (3D)'}</span>
        </button>

        <div className="h-4 w-px bg-slate-800 mx-0.5" />

        {/* Camera Presets */}
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'boardroom', label: 'Boardroom' },
          { id: 'it', label: 'Dev Bay' },
          { id: 'finance', label: 'Finance' },
          { id: 'creative', label: 'Creative' }
        ].map((cam) => (
          <button
            key={cam.id}
            onClick={() => {
              setCameraPreset(cam.id);
              audioSystem.playUiClick(650);
            }}
            disabled={isOwnerWalkMode}
            className={`px-2.5 py-1 rounded-lg transition-all text-[11px] font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
              !isOwnerWalkMode && cameraPreset === cam.id
                ? 'bg-slate-800 text-white font-semibold shadow-sm border border-slate-700'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
            }`}
          >
            {cam.label}
          </button>
        ))}

        {/* Path Trails Toggle */}
        <button
          onClick={togglePathTrails}
          title="Toggle A* NavMesh Corridor Laser Trails"
          className={`p-1.5 ml-1 rounded-lg border transition-all cursor-pointer ${
            showPathTrails
              ? 'bg-sky-950/60 text-sky-400 border-sky-800/80 shadow-sm'
              : 'text-slate-500 border-transparent hover:text-slate-300'
          }`}
        >
          <Route className="w-3.5 h-3.5" />
        </button>

        {/* MiniMap Toggle */}
        <button
          onClick={toggleMiniMap}
          title="Toggle Tactical Mini-Map Radar"
          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
            showMiniMap
              ? 'bg-sky-950/60 text-sky-400 border-sky-800/80 shadow-sm'
              : 'text-slate-500 border-transparent hover:text-slate-300'
          }`}
        >
          <Map className="w-3.5 h-3.5" />
        </button>

        {/* Master Sound Toggle */}
        <button
          onClick={handleMuteToggle}
          title={isMuted ? 'Unmute All Sounds' : 'Mute All Sounds'}
          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
            !isMuted
              ? 'bg-slate-800 text-slate-300 border-slate-700'
              : 'text-slate-500 border-transparent hover:text-slate-300'
          }`}
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-sky-400" />}
        </button>
      </div>

      {/* Right: Operational Scenarios & APM */}
      <div className="flex items-center gap-2.5">
        {/* Quick Scenario Triggers */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => triggerScenario('feature-sprint')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
          >
            <Play className="w-3 h-3 text-sky-400 fill-current" />
            <span className="hidden sm:inline">Sprint</span>
          </button>

          <button
            onClick={() => triggerScenario('security-incident')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
            title="OWASP ASI05 Security Incident Simulation"
          >
            <AlertTriangle className="w-3 h-3 text-rose-400" />
            <span className="hidden md:inline">SecOps</span>
          </button>

          <button
            onClick={() => triggerScenario('market-launch')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
            title="Marketing & Growth Launch Campaign"
          >
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span className="hidden md:inline">Launch</span>
          </button>
        </div>

        {/* Primary Action: Dispatch Custom Task */}
        <button
          onClick={() => {
            setCustomTaskOpen(true);
            audioSystem.playUiClick(750);
          }}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-md shadow-sky-600/30 transition-all cursor-pointer hover:scale-105 active:scale-95"
        >
          <Terminal className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">+ Dispatch Task</span>
        </button>

        {/* Modal Triggers */}
        <div className="flex items-center gap-1 border-l border-slate-800 pl-2">
          <button
            onClick={() => {
              setTelemetryOpen(true);
              audioSystem.playUiClick(700);
            }}
            title="OpenInference OTel APM Telemetry"
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Activity className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setSecurityOpen(true);
              audioSystem.playUiClick(700);
            }}
            title="OWASP Agentic Security Center"
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Shield className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
