import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useOfficeStore } from './store/useOfficeStore.js';
import { OfficeScene } from './components/3d/OfficeScene.jsx';
import { TopNavBar } from './components/ui/TopNavBar.jsx';
import { ActivityFeed } from './components/ui/ActivityFeed.jsx';
import { AgentInspector } from './components/ui/AgentInspector.jsx';
import { TelemetryModal } from './components/ui/TelemetryModal.jsx';
import { SecurityModal } from './components/ui/SecurityModal.jsx';
import { TaskPromptModal } from './components/ui/TaskPromptModal.jsx';
import { DivisionNavigator } from './components/ui/DivisionNavigator.jsx';
import { CameraControlsWidget } from './components/ui/CameraControlsWidget.jsx';
import { MiniMapRadar } from './components/ui/MiniMapRadar.jsx';
import { MousePointer, Eye, Compass } from 'lucide-react';

export function App() {
  const [socket, setSocket] = useState(null);

  const setConnected = useOfficeStore((state) => state.setConnected);
  const setInitialState = useOfficeStore((state) => state.setInitialState);
  const updateAgentData = useOfficeStore((state) => state.updateAgentData);
  const addActivityLog = useOfficeStore((state) => state.addActivityLog);
  const setAgentThought = useOfficeStore((state) => state.setAgentThought);
  const setActiveWorkflow = useOfficeStore((state) => state.setActiveWorkflow);
  const setTelemetryMetrics = useOfficeStore((state) => state.setTelemetryMetrics);
  const setSecurityReport = useOfficeStore((state) => state.setSecurityReport);
  const isOwnerWalkMode = useOfficeStore((state) => state.isOwnerWalkMode);

  useEffect(() => {
    // Connect to Backend Socket.IO
    const newSocket = io('/', {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000
    });

    newSocket.on('connect', () => {
      console.log('Connected to Agent Workspace Backend');
      setConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.warn('Disconnected from backend');
      setConnected(false);
    });

    newSocket.on('init:state', (data) => {
      setInitialState(data);
    });

    newSocket.on('agent:updated', ({ id, updates }) => {
      updateAgentData(id, updates);
    });

    newSocket.on('agent:move', ({ agentId, to }) => {
      updateAgentData(agentId, { targetPosition: to, status: 'WALKING' });
    });

    newSocket.on('agent:thought_stream', ({ agentId, thought }) => {
      setAgentThought(agentId, thought);
    });

    newSocket.on('activity:new_log', (logItem) => {
      addActivityLog(logItem);
    });

    newSocket.on('workflow:status', (workflow) => {
      setActiveWorkflow(workflow);
    });

    newSocket.on('telemetry:metrics_updated', (metrics) => {
      setTelemetryMetrics(metrics);
    });

    newSocket.on('security:alert', () => {
      fetch('/api/security')
        .then((r) => r.json())
        .then((data) => setSecurityReport(data))
        .catch(console.error);
    });

    setSocket(newSocket);

    // Initial HTTP fetch fallback
    fetch('/api/office/state')
      .then((res) => res.json())
      .then((data) => setInitialState(data))
      .catch((err) => console.log('HTTP fallback fetch:', err));

    return () => {
      newSocket.disconnect();
    };
  }, [
    setConnected,
    setInitialState,
    updateAgentData,
    addActivityLog,
    setAgentThought,
    setActiveWorkflow,
    setTelemetryMetrics,
    setSecurityReport
  ]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none">
      {/* Top Controls & Status Bar */}
      <TopNavBar socket={socket} />

      {/* 3D WebGL / WebGPU Spatial Office Canvas */}
      <main className="w-full h-full">
        <OfficeScene />
      </main>

      {/* Floating Camera Smooth Manipulation & Viewport Gizmo Toolbar */}
      <CameraControlsWidget />

      {/* Tactical 2D Mini-Map Radar (Collapsible & Interactive) */}
      <MiniMapRadar />

      {/* Real-time Activity Feed Stream (Filterable, Searchable, Fluid Drawer) */}
      <ActivityFeed />

      {/* Deep Agent Inspector (Appears on Raycast Click) */}
      <AgentInspector socket={socket} />

      {/* OpenInference APM Telemetry Modal */}
      <TelemetryModal />

      {/* OWASP Agentic Security Center Modal */}
      <SecurityModal />

      {/* Custom Task Dispatcher Modal */}
      <TaskPromptModal socket={socket} />

      {/* Corporate Division Quick-Filter & Navigation Dock */}
      <DivisionNavigator />

      {/* Bottom-Center Spatial Guidance Hint (Hidden in Walk Mode) */}
      {!isOwnerWalkMode && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/70 border border-slate-700/50 text-[11px] text-slate-300 backdrop-blur-md shadow-xl">
          <MousePointer className="w-3.5 h-3.5 text-sky-400" />
          <span>Left-Drag: Rotate • Right-Drag: Pan (Geser) • Scroll: Smooth Zoom • Click Agent to Inspect</span>
        </div>
      )}
    </div>
  );
}

export default App;
