import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { OfficeOrchestrator } from './orchestrator.js';
import { telemetryTracer } from './telemetry.js';
import { agenticSecurity } from './security.js';
import { OFFICE_ZONES, OFFICE_DIVISIONS, WORKSTATIONS, BOARDROOM_SEATS } from './mockData.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  connectionStateRecovery: {
    maxDisconnectionDuration: 2 * 60 * 1000,
    skipMiddlewares: true
  }
});

app.use(cors());
app.use(express.json());

const orchestrator = new OfficeOrchestrator(io);

// REST API Endpoints
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    agentsOnline: orchestrator.agents.length,
    activeWorkflow: orchestrator.activeWorkflow ? orchestrator.activeWorkflow.name : null,
    uptimeSec: process.uptime()
  });
});

app.get('/api/office/state', (req, res) => {
  res.json({
    agents: orchestrator.agents,
    divisions: OFFICE_DIVISIONS,
    zones: OFFICE_ZONES,
    workstations: WORKSTATIONS,
    boardroomSeats: BOARDROOM_SEATS,
    activeWorkflow: orchestrator.activeWorkflow,
    logs: orchestrator.activityLogs.slice(0, 50),
    telemetry: telemetryTracer.getMetrics(),
    security: agenticSecurity.getSecurityReport()
  });
});

app.get('/api/telemetry', (req, res) => {
  res.json(telemetryTracer.getMetrics());
});

app.get('/api/security', (req, res) => {
  res.json(agenticSecurity.getSecurityReport());
});

// Scenario Endpoints
app.post('/api/scenarios/feature-sprint', async (req, res) => {
  res.json({ success: true, message: 'All-Hands Feature Sprint scenario triggered' });
  orchestrator.runFeatureSprintScenario();
});

app.post('/api/scenarios/security-incident', async (req, res) => {
  res.json({ success: true, message: 'Security Incident scenario triggered' });
  orchestrator.runSecurityIncidentScenario();
});

app.post('/api/scenarios/market-launch', async (req, res) => {
  res.json({ success: true, message: 'Corporate Launch scenario triggered' });
  orchestrator.runMarketLaunchScenario();
});

app.post('/api/tasks/custom', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'Prompt is required' });
  res.json({ success: true, message: 'Custom company task queued' });
  orchestrator.executeCustomPrompt(prompt);
});

// Human-in-the-Loop Controls
app.post('/api/agents/:id/pause', (req, res) => {
  const agent = orchestrator.pauseAgent(req.params.id);
  res.json({ success: true, agent });
});

app.post('/api/agents/:id/resume', (req, res) => {
  const agent = orchestrator.resumeAgent(req.params.id);
  res.json({ success: true, agent });
});

app.post('/api/agents/:id/prompt', (req, res) => {
  const { prompt } = req.body;
  orchestrator.injectPrompt(req.params.id, prompt);
  res.json({ success: true, message: 'Instruction delivered to agent' });
});

app.post('/api/agents/:id/quarantine', (req, res) => {
  const event = agenticSecurity.quarantineAgent(req.params.id, req.body.reason || 'Owner Manual Lock');
  orchestrator.updateAgent(req.params.id, {
    status: 'ALERT',
    statusMessage: 'QUARANTINED by Security Warden'
  });
  io.emit('security:alert', event);
  res.json({ success: true, event });
});

app.post('/api/agents/:id/release-quarantine', (req, res) => {
  const event = agenticSecurity.releaseQuarantine(req.params.id);
  orchestrator.updateAgent(req.params.id, {
    status: 'WORKING',
    statusMessage: 'Quarantine cleared. Normal sandbox limits active.'
  });
  io.emit('security:alert', event);
  res.json({ success: true, event });
});

// Socket.IO event handling
io.on('connection', (socket) => {
  console.log(`[Socket.IO] Client connected: ${socket.id}`);

  socket.emit('init:state', {
    agents: orchestrator.agents,
    divisions: OFFICE_DIVISIONS,
    zones: OFFICE_ZONES,
    workstations: WORKSTATIONS,
    boardroomSeats: BOARDROOM_SEATS,
    activeWorkflow: orchestrator.activeWorkflow,
    logs: orchestrator.activityLogs.slice(0, 50),
    telemetry: telemetryTracer.getMetrics(),
    security: agenticSecurity.getSecurityReport()
  });

  socket.on('trigger:scenario', (scenarioType) => {
    console.log(`[Socket.IO] Triggered scenario: ${scenarioType}`);
    if (scenarioType === 'feature-sprint') orchestrator.runFeatureSprintScenario();
    if (scenarioType === 'security-incident') orchestrator.runSecurityIncidentScenario();
    if (scenarioType === 'market-launch') orchestrator.runMarketLaunchScenario();
  });

  socket.on('submit:custom_task', (promptText) => {
    orchestrator.executeCustomPrompt(promptText);
  });

  socket.on('agent:action_pause', (agentId) => {
    orchestrator.pauseAgent(agentId);
  });

  socket.on('agent:action_resume', (agentId) => {
    orchestrator.resumeAgent(agentId);
  });

  socket.on('agent:action_prompt', ({ agentId, prompt }) => {
    orchestrator.injectPrompt(agentId, prompt);
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`[Nexus 3D Office Backend] Running on http://localhost:${PORT}`);
  console.log(`[Socket.IO Server] Ready for real-time WebSocket connections`);
});
