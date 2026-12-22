import { create } from 'zustand';

export const useOfficeStore = create((set, get) => ({
  agents: [],
  divisions: [],
  firedAgents: [],
  selectedAgentId: null,
  hoveredAgentId: null,
  fireTargetId: null, // Agent id targeted by the Fire Employee confirmation modal
  activeDivisionFilter: 'ALL', // 'ALL' | 'div-exec' | 'div-it' | 'div-finance' | 'div-creative' | 'div-ops'
  activeWorkflow: null,
  activityLogs: [],
  telemetry: {
    totalTokens: 1845000,
    promptTokens: 1520000,
    completionTokens: 325000,
    totalCostUsd: 6.84,
    avgLatencyMs: 320,
    p95LatencyMs: 440,
    totalSpansCount: 56,
    recentSpans: []
  },
  security: {
    firewallActive: true,
    quarantinedAgents: [],
    totalEventsAudit: 3,
    recentEvents: []
  },

  // Camera Management & Navigation
  cameraPreset: 'overview', // 'overview' | 'exec' | 'it' | 'finance' | 'creative' | 'vault' | 'boardroom' | 'lounge' | 'follow' | 'birdseye' | 'iso'
  isCameraTransitioning: false,
  isAutoOrbit: false,
  autoOrbitSpeed: 0.35,
  cameraHeadingDeg: 0,
  zoomLevel: 1.0,

  // Owner Game Walk Mode
  isOwnerWalkMode: false, // true = WASD 3D walking inside office like an FPS game
  isThirdPerson: false, // false = First Person (FPS), true = Third Person behind avatar
  isSprinting: false,
  isCrouching: false,
  isJumping: false,
  ownerPosition: [0, 1.68, 6.5],
  ownerRotation: [0, 0, 0],
  interactTarget: null, // Proximity interactable object: { type: 'agent' | 'server' | 'screen' | 'coffee', id, label, description }

  // Visuals & HUD
  showPathTrails: true,
  showMiniMap: true,
  isMuted: false,
  isTelemetryOpen: false,
  isSecurityOpen: false,
  isCustomTaskOpen: false,
  isConnected: false,
  activePaths: {},

  // Activity Stream States
  activityFilter: 'ALL', // 'ALL' | 'TOOL' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'INFO'
  activitySearchQuery: '',
  isActivityDrawerOpen: true,
  isActivityExpanded: false,
  isAudioNotificationEnabled: true,

  // Actions
  setConnected: (status) => set({ isConnected: status }),

  setInitialState: (data) => set({
    agents: data.agents || [],
    divisions: data.divisions || [],
    activityLogs: data.logs || [],
    activeWorkflow: data.activeWorkflow || null,
    telemetry: data.telemetry || get().telemetry,
    security: data.security || get().security
  }),

  updateAgentData: (id, updates) => set((state) => ({
    agents: state.agents.map((agent) =>
      agent.id === id ? { ...agent, ...updates } : agent
    )
  })),

  selectAgent: (agentId) => {
    const currentSelected = get().selectedAgentId;
    if (currentSelected === agentId && agentId) return;

    set((state) => ({
      selectedAgentId: agentId,
      cameraPreset: agentId ? 'follow' : (state.cameraPreset === 'follow' ? 'overview' : state.cameraPreset),
      isAutoOrbit: false
    }));
  },

  setHoveredAgent: (agentId) => set({ hoveredAgentId: agentId }),

  setDivisionFilter: (divisionId) => set({ activeDivisionFilter: divisionId }),

  setCameraPreset: (preset) => set((state) => ({
    cameraPreset: preset,
    isOwnerWalkMode: false,
    isAutoOrbit: false,
    isCameraTransitioning: true
  })),

  setCameraTransitioning: (val) => set({ isCameraTransitioning: val }),

  toggleAutoOrbit: () => set((state) => ({
    isAutoOrbit: !state.isAutoOrbit,
    isOwnerWalkMode: false
  })),

  setAutoOrbitSpeed: (speed) => set({ autoOrbitSpeed: speed }),

  setCameraHeadingDeg: (deg) => set({ cameraHeadingDeg: deg }),

  toggleOwnerWalkMode: () => set((state) => {
    const nextMode = !state.isOwnerWalkMode;
    return {
      isOwnerWalkMode: nextMode,
      cameraPreset: nextMode ? 'walk' : 'overview',
      isAutoOrbit: false
    };
  }),

  setThirdPerson: (val) => set({ isThirdPerson: val }),
  toggleThirdPerson: () => set((state) => ({ isThirdPerson: !state.isThirdPerson })),

  setOwnerPosition: (pos) => set({ ownerPosition: pos }),
  setOwnerRotation: (rot) => set({ ownerRotation: rot }),
  setInteractTarget: (target) => set({ interactTarget: target }),

  setPlayerMovementState: (updates) => set((state) => ({ ...state, ...updates })),

  togglePathTrails: () => set((state) => ({ showPathTrails: !state.showPathTrails })),
  toggleMiniMap: () => set((state) => ({ showMiniMap: !state.showMiniMap })),
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

  setTelemetryOpen: (open) => set({ isTelemetryOpen: open }),
  setSecurityOpen: (open) => set({ isSecurityOpen: open }),
  setCustomTaskOpen: (open) => set({ isCustomTaskOpen: open }),

  // Activity Stream Actions
  addActivityLog: (log) => set((state) => ({
    activityLogs: [log, ...state.activityLogs.slice(0, 199)]
  })),

  setActivityFilter: (filter) => set({ activityFilter: filter }),
  setActivitySearchQuery: (query) => set({ activitySearchQuery: query }),
  setActivityDrawerOpen: (open) => set({ isActivityDrawerOpen: open }),
  setActivityExpanded: (expanded) => set({ isActivityExpanded: expanded }),
  toggleAudioNotifications: () => set((state) => ({ isAudioNotificationEnabled: !state.isAudioNotificationEnabled })),

  setAgentThought: (agentId, thought) => set((state) => ({
    agents: state.agents.map((a) =>
      a.id === agentId ? { ...a, thoughtStream: thought } : a
    )
  })),

  setActiveWorkflow: (workflow) => set({ activeWorkflow: workflow }),

  setTelemetryMetrics: (metrics) => set({ telemetry: metrics }),
  setSecurityReport: (report) => set({ security: report }),

  setActivePath: (agentId, pathWaypoints) => set((state) => ({
    activePaths: { ...state.activePaths, [agentId]: pathWaypoints }
  })),

  clearActivePath: (agentId) => set((state) => {
    const updated = { ...state.activePaths };
    delete updated[agentId];
    return { activePaths: updated };
  }),

  setFireTargetId: (agentId) => set({ fireTargetId: agentId }),

  // Fire an agent: record in firedAgents; AgentBehaviorSystem handles the exit walk
  fireAgent: (agentId) => set((state) =>
    state.firedAgents.includes(agentId)
      ? {}
      : { firedAgents: [...state.firedAgents, agentId] }
  )
}));

if (typeof window !== 'undefined') {
  window.__OFFICE_STORE__ = useOfficeStore;
}
