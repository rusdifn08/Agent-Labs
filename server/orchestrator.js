import { INITIAL_AGENTS, WORKSTATIONS, BOARDROOM_SEATS, OFFICE_ZONES, OFFICE_DIVISIONS } from './mockData.js';
import { telemetryTracer } from './telemetry.js';
import { agenticSecurity } from './security.js';

/**
 * Enterprise LangGraph-Style Multi-Agent Orchestrator
 * Coordinates 16 Autonomous Corporate Agents across 5 Divisions
 */

export class OfficeOrchestrator {
  constructor(io) {
    this.io = io;
    this.agents = JSON.parse(JSON.stringify(INITIAL_AGENTS));
    this.activeWorkflow = null;
    this.workflowStepIndex = 0;
    this.isPaused = false;
    this.activityLogs = [];
    this.currentLoopTimeout = null;

    this.addLog({
      level: 'INFO',
      source: 'ORCHESTRATOR',
      message: 'Nexus Enterprise Multi-Division State Engine initialized. All 16 corporate AI agents active at their stations.',
      agentId: null
    });
  }

  setIO(io) {
    this.io = io;
  }

  addLog({ level = 'INFO', source = 'SYSTEM', message, agentId = null, tool = null, spanId = null }) {
    const logItem = {
      id: 'log-' + Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString('id-ID', { hour12: false }),
      level,
      source,
      message,
      agentId,
      tool,
      spanId
    };
    this.activityLogs.unshift(logItem);
    if (this.activityLogs.length > 150) this.activityLogs.pop();

    if (this.io) {
      this.io.emit('activity:new_log', logItem);
    }
    return logItem;
  }

  getAgent(id) {
    return this.agents.find(a => a.id === id);
  }

  updateAgent(id, updates) {
    const agent = this.getAgent(id);
    if (!agent) return null;

    Object.assign(agent, updates);
    if (this.io) {
      this.io.emit('agent:updated', { id, updates });
    }
    return agent;
  }

  async moveAgent(agentId, targetPos, destinationName = 'Destination', durationMs = 2200) {
    const agent = this.getAgent(agentId);
    if (!agent) return;

    this.updateAgent(agentId, {
      status: 'WALKING',
      statusMessage: `Navigating to ${destinationName}...`,
      targetPosition: targetPos
    });

    this.addLog({
      level: 'INFO',
      source: agent.name,
      agentId: agent.id,
      message: `Walking across office corridor to ${destinationName}.`
    });

    if (this.io) {
      this.io.emit('agent:move', {
        agentId,
        from: agent.currentPosition,
        to: targetPos,
        destinationName
      });
    }

    await this.delay(durationMs);

    this.updateAgent(agentId, {
      currentPosition: targetPos,
      targetPosition: null
    });
  }

  async streamThoughts(agentId, thoughtText, speedMs = 25) {
    const agent = this.getAgent(agentId);
    if (!agent) return;

    let accumulated = '';
    const words = thoughtText.split(' ');

    for (const word of words) {
      if (this.isPaused) {
        await this.waitForResume();
      }
      accumulated += (accumulated ? ' ' : '') + word;
      agent.thoughtStream = accumulated;

      if (this.io) {
        this.io.emit('agent:thought_stream', { agentId, thought: accumulated });
      }
      await this.delay(speedMs);
    }
  }

  async executeTool(agentId, toolName, inputPayload, simulatedOutput, durationMs = 1200) {
    const agent = this.getAgent(agentId);
    if (!agent) return null;

    // OWASP Security & Sandbox Audit
    const audit = agenticSecurity.auditToolExecution({
      agentId: agent.id,
      agentName: agent.name,
      toolName,
      inputPayload: JSON.stringify(inputPayload)
    });

    const span = telemetryTracer.createSpan({
      agentId: agent.id,
      agentName: agent.name,
      spanType: 'TOOL',
      name: `tool:${toolName}`,
      attributes: {
        'tool.name': toolName,
        'tool.input': JSON.stringify(inputPayload),
        'security.sandbox_audit': audit.reason
      }
    });

    if (!audit.allowed) {
      telemetryTracer.finishSpan(span, { output: audit.reason, status: 'ERROR' });
      this.updateAgent(agentId, {
        status: 'ALERT',
        statusMessage: `Security Sandbox Blocked: ${audit.reason}`
      });
      this.addLog({
        level: 'WARNING',
        source: 'OWASP_WARDEN',
        agentId: agent.id,
        tool: toolName,
        message: `Blocked ${toolName}: ${audit.reason}`,
        spanId: span.spanId
      });
      return { success: false, error: audit.reason };
    }

    this.updateAgent(agentId, {
      status: 'WORKING',
      statusMessage: `Executing ${toolName} [Container Sandbox]...`
    });

    this.addLog({
      level: 'TOOL',
      source: agent.name,
      agentId: agent.id,
      tool: toolName,
      message: `Executing ${toolName} in isolated micro-sandbox.`,
      spanId: span.spanId
    });

    if (this.io) {
      this.io.emit('agent:tool_call', {
        agentId,
        toolName,
        inputPayload,
        status: 'RUNNING'
      });
    }

    await this.delay(durationMs);

    telemetryTracer.finishSpan(span, { output: JSON.stringify(simulatedOutput), status: 'OK' });

    const toolRecord = {
      name: toolName,
      status: 'SUCCESS',
      time: new Date().toLocaleTimeString('id-ID', { hour12: false }),
      target: typeof simulatedOutput === 'string' ? simulatedOutput : JSON.stringify(simulatedOutput).slice(0, 30)
    };
    const updatedTools = [toolRecord, ...(agent.recentTools || []).slice(0, 4)];

    this.updateAgent(agentId, { recentTools: updatedTools });

    return { success: true, result: simulatedOutput };
  }

  async runLLMInference(agentId, prompt, tokenCounts = { prompt: 850, completion: 240 }) {
    const agent = this.getAgent(agentId);
    if (!agent) return;

    this.updateAgent(agentId, {
      status: 'THINKING',
      statusMessage: `Reasoning with ${agent.model} (${tokenCounts.prompt} tokens)...`
    });

    const span = telemetryTracer.createSpan({
      agentId: agent.id,
      agentName: agent.name,
      spanType: 'LLM',
      name: `inference:${agent.model}`,
      attributes: { 'prompt.preview': prompt.slice(0, 100) }
    });

    if (this.io) {
      this.io.emit('telemetry:span_start', span);
    }

    await this.delay(800);

    telemetryTracer.finishSpan(span, {
      promptTokens: tokenCounts.prompt,
      completionTokens: tokenCounts.completion,
      model: agent.model,
      status: 'OK'
    });

    agent.contextTokensUsed = Math.min(agent.contextWindowMax, agent.contextTokensUsed + tokenCounts.completion + 150);
    agent.metrics.totalTokens += tokenCounts.prompt + tokenCounts.completion;
    agent.metrics.promptTokens += tokenCounts.prompt;
    agent.metrics.completionTokens += tokenCounts.completion;
    agent.metrics.totalCalls += 1;
    agent.metrics.totalCostUsd = parseFloat((agent.metrics.totalCostUsd + (tokenCounts.prompt * 0.000003) + (tokenCounts.completion * 0.000015)).toFixed(3));

    this.updateAgent(agentId, {
      contextTokensUsed: agent.contextTokensUsed,
      metrics: { ...agent.metrics }
    });

    if (this.io) {
      this.io.emit('telemetry:metrics_updated', telemetryTracer.getMetrics());
    }
  }

  // Skenario 1: All-Hands Company Product Launch
  async runFeatureSprintScenario() {
    this.activeWorkflow = {
      id: 'wf-sprint-' + Date.now(),
      name: 'Sprint v2.4: 3D Multi-Division Enterprise Release',
      description: 'Cross-functional sync: CEO kicks off -> CTO scopes -> Devs build -> QA tests -> Finance approves -> Marketing launches.',
      status: 'RUNNING',
      startTime: Date.now()
    };

    if (this.io) this.io.emit('workflow:status', this.activeWorkflow);

    try {
      // 1. Risa Hanipah (CEO) calls sync in Grand Boardroom
      this.addLog({ level: 'INFO', source: 'Risa Hanipah', agentId: 'agent-ceo', message: 'Calling All-Hands Executive & Engineering sync in Grand Boardroom.' });
      
      const ceoBoardSeat = BOARDROOM_SEATS.find(s => s.id === 'bseat-head-n');
      const ctoBoardSeat = BOARDROOM_SEATS.find(s => s.id === 'bseat-1');
      const pmBoardSeat = BOARDROOM_SEATS.find(s => s.id === 'bseat-2');

      await this.moveAgent('agent-ceo', ceoBoardSeat.position, 'Grand Boardroom (Head)');
      await this.moveAgent('agent-cto', ctoBoardSeat.position, 'Grand Boardroom');
      await this.moveAgent('agent-pm', pmBoardSeat.position, 'Grand Boardroom');

      this.updateAgent('agent-ceo', { rotation: ceoBoardSeat.rotation, status: 'COLLABORATING', statusMessage: 'Chairing All-Hands Product Sync' });
      this.updateAgent('agent-cto', { rotation: ctoBoardSeat.rotation, status: 'COLLABORATING', statusMessage: 'Aligning Technical Scoping' });
      this.updateAgent('agent-pm', { rotation: pmBoardSeat.rotation, status: 'COLLABORATING', statusMessage: 'Presenting Sprint Backlog' });

      await this.streamThoughts('agent-ceo', 'Market demands real-time spatial monitoring across all 5 divisions. David, initiate architecture dispatch.');
      await this.delay(1200);

      // 2. Rusdi Fadli Nuryuda (CTO) returns to Tech Suite and dispatches engineering
      const ctoDesk = WORKSTATIONS.find(w => w.agentId === 'agent-cto');
      await this.moveAgent('agent-cto', ctoDesk.chairPosition, 'CTO Architecture Desk');
      this.updateAgent('agent-cto', { rotation: ctoDesk.rotation, status: 'WORKING', statusMessage: 'Dispatching engineering tasks' });

      await this.executeTool('agent-cto', 'langgraph.compile_graph', { workflow: 'v2.4 Enterprise Release', nodes: 8 }, 'Compiled DAG checkpoint chk_88291');

      // 3. Frontend & Backend Engineers execute at Dev Bay
      this.updateAgent('agent-fe', { status: 'WORKING', statusMessage: 'Writing React Three Fiber Walkthrough controller' });
      this.updateAgent('agent-be', { status: 'WORKING', statusMessage: 'Optimizing Redis state persistence & WebSocket sync' });

      await this.runLLMInference('agent-fe', 'Implement first-person owner walk mode with WASD collision check.', { prompt: 1350, completion: 450 });
      await this.executeTool('agent-fe', 'mcp.write_code', { path: 'src/components/3d/OwnerWalkController.jsx' }, 'Saved OwnerWalkController.jsx (320 lines)');

      await this.runLLMInference('agent-be', 'Implement zero-latency message deduplication for 16 concurrent agent workers.', { prompt: 1200, completion: 380 });
      await this.executeTool('agent-be', 'mcp.exec_sandboxed_bash', { command: 'go test ./pkg/cluster' }, 'Benchmark passed: 142k ops/sec');

      // 4. Elena (QA) runs test rig
      this.updateAgent('agent-qa', { status: 'WORKING', statusMessage: 'Executing Playwright E2E across all 5 divisions...' });
      await this.executeTool('agent-qa', 'qa.run_test_suite', { suite: 'All-Division-Integration' }, 'Pass: 340/340 tests passed, 0 regressions.');

      // 5. Liam (DevOps) deploys to Kubernetes
      this.updateAgent('agent-devops', { status: 'WORKING', statusMessage: 'Rolling deployment to Production Cluster...' });
      await this.executeTool('agent-devops', 'k8s.apply_deployment', { release: 'v2.4-stable' }, 'Production rollout complete. 100% healthy pods.');

      // 6. Finance & Marketing review and publish
      this.updateAgent('agent-fin', { status: 'WORKING', statusMessage: 'Verifying revenue attribution model' });
      this.updateAgent('agent-copy', { status: 'WORKING', statusMessage: 'Publishing global release announcement' });

      await this.delay(1500);

      // Return CEO and PM to desks
      const ceoDesk = WORKSTATIONS.find(w => w.agentId === 'agent-ceo');
      const pmDesk = WORKSTATIONS.find(w => w.agentId === 'agent-pm');
      await this.moveAgent('agent-ceo', ceoDesk.chairPosition, 'CEO Suite');
      await this.moveAgent('agent-pm', pmDesk.chairPosition, 'PM Agile Station');

      this.updateAgent('agent-ceo', { rotation: ceoDesk.rotation, status: 'WORKING', statusMessage: 'Reviewing quarterly roadmap' });
      this.updateAgent('agent-pm', { rotation: pmDesk.rotation, status: 'WORKING', statusMessage: 'Sprint v2.4 completed' });

      // Celebration
      this.updateAgent('agent-fe', { status: 'CELEBRATING', statusMessage: 'Sprint v2.4 shipped successfully!' });
      this.updateAgent('agent-be', { status: 'CELEBRATING', statusMessage: 'All systems 100% green!' });

      this.addLog({
        level: 'SUCCESS',
        source: 'ORCHESTRATOR',
        message: 'Sprint v2.4 successfully completed and deployed across all corporate divisions!'
      });

      this.activeWorkflow.status = 'COMPLETED';
      if (this.io) this.io.emit('workflow:status', this.activeWorkflow);

      await this.delay(4000);
      this.updateAgent('agent-fe', { status: 'WORKING', statusMessage: 'Monitoring live frontend telemetry' });
      this.updateAgent('agent-be', { status: 'WORKING', statusMessage: 'Standing by for next sprint backlog' });

    } catch (err) {
      console.error('Workflow error:', err);
    }
  }

  // Skenario 2: Security & Egress Breach Response
  async runSecurityIncidentScenario() {
    this.activeWorkflow = {
      id: 'wf-sec-' + Date.now(),
      name: 'Incident: Security Vault Egress Anomaly Mitigation',
      description: 'Agus Wijaya alerts on unauthorized egress -> Rizky Ramadhan locks firewall -> Budi Santoso audits AST -> Resolved.',
      status: 'RUNNING',
      startTime: Date.now()
    };

    if (this.io) this.io.emit('workflow:status', this.activeWorkflow);

    this.updateAgent('agent-sec', {
      status: 'ALERT',
      statusMessage: 'CRITICAL: Egress anomaly detected on Server Rack #3!'
    });

    this.addLog({
      level: 'WARNING',
      source: 'Agus Wijaya',
      agentId: 'agent-sec',
      message: 'OWASP ASI05 Security Alert: Blocked egress connection to unverified IP 185.220.101.4!'
    });

    await this.executeTool('agent-sec', 'sec.emergency_lockdown', { rackId: 'rack-03' }, 'Container network interface detached. Egress severed.');

    // Marcus notifies DevOps and CTO
    this.updateAgent('agent-devops', { status: 'WORKING', statusMessage: 'Applying zero-trust Kubernetes egress policy' });
    await this.executeTool('agent-devops', 'k8s.apply_network_policy', { policy: 'deny-all-unregistered-egress' }, 'NetworkPolicy applied across all worker namespaces.');

    this.updateAgent('agent-sec', { status: 'WORKING', statusMessage: 'Security vault secured. Egress firewall 100% nominal.' });

    this.addLog({
      level: 'SUCCESS',
      source: 'Agus Wijaya',
      agentId: 'agent-sec',
      message: 'Incident eradicated. Zero data leakage detected. Vault locked.'
    });

    this.activeWorkflow.status = 'COMPLETED';
    if (this.io) this.io.emit('workflow:status', this.activeWorkflow);
  }

  // Skenario 3: Marketing & Business Launch
  async runMarketLaunchScenario() {
    this.activeWorkflow = {
      id: 'wf-launch-' + Date.now(),
      name: 'Launch: Q3 Corporate Expansion & Marketing Blast',
      description: 'Fitri Handayani delivers enterprise pipeline -> Fajar Nugraha publishes copy -> Maya Puspita delivers brand assets -> CEO signs off.',
      status: 'RUNNING',
      startTime: Date.now()
    };

    if (this.io) this.io.emit('workflow:status', this.activeWorkflow);

    this.updateAgent('agent-biz', { status: 'WORKING', statusMessage: 'Exporting \$1.2M signed enterprise pipeline' });
    await this.executeTool('agent-biz', 'biz.export_pipeline', { quarter: 'Q3' }, 'Pipeline verified: \$1.2M committed ARR.');

    this.updateAgent('agent-copy', { status: 'WORKING', statusMessage: 'Distributing technical press release & changelog' });
    await this.executeTool('agent-copy', 'copy.publish_press_release', { channels: ['ProductHunt', 'HackerNews', 'TechCrunch'] }, 'Published across 3 global tech channels.');

    this.updateAgent('agent-growth', { status: 'WORKING', statusMessage: 'Monitoring conversion surge (traffic +45%)' });

    this.addLog({
      level: 'SUCCESS',
      source: 'Fajar Nugraha',
      agentId: 'agent-copy',
      message: 'Launch campaign live! Influx of 15,000 new enterprise developer visits.'
    });

    this.activeWorkflow.status = 'COMPLETED';
    if (this.io) this.io.emit('workflow:status', this.activeWorkflow);
  }

  // Custom Task Dispatch
  async executeCustomPrompt(promptText) {
    this.activeWorkflow = {
      id: 'wf-custom-' + Date.now(),
      name: `Task: "${promptText.slice(0, 30)}..."`,
      description: promptText,
      status: 'RUNNING',
      startTime: Date.now()
    };

    if (this.io) this.io.emit('workflow:status', this.activeWorkflow);

    this.addLog({
      level: 'INFO',
      source: 'OWNER',
      message: `Owner dispatched company directive: "${promptText}"`
    });

    // PM decomposes task
    await this.runLLMInference('agent-pm', `Decompose company directive: "${promptText}" into division tasks.`, { prompt: 950, completion: 280 });
    await this.streamThoughts('agent-pm', `Directing task to IT & Engineering and Finance divisions. Monitoring execution state.`);

    // Engineering processes
    this.updateAgent('agent-fe', { status: 'WORKING', statusMessage: `Implementing directive: "${promptText.slice(0, 25)}..."` });
    await this.executeTool('agent-fe', 'mcp.custom_runner', { prompt: promptText }, 'Executed cleanly in container sandbox.');

    this.updateAgent('agent-fe', { status: 'CELEBRATING', statusMessage: 'Task resolved successfully!' });
    await this.delay(2000);

    this.updateAgent('agent-fe', { status: 'WORKING', statusMessage: 'Ready for next assignment' });

    this.activeWorkflow.status = 'COMPLETED';
    if (this.io) this.io.emit('workflow:status', this.activeWorkflow);
  }

  pauseAgent(agentId) {
    const agent = this.updateAgent(agentId, { isPaused: true, status: 'IDLE', statusMessage: 'PAUSED by Owner' });
    this.addLog({ level: 'WARNING', source: 'OWNER', agentId, message: `Agent ${agent.name} paused by Owner.` });
    return agent;
  }

  resumeAgent(agentId) {
    const agent = this.updateAgent(agentId, { isPaused: false, status: 'WORKING', statusMessage: 'Resumed by Owner' });
    this.addLog({ level: 'INFO', source: 'OWNER', agentId, message: `Agent ${agent.name} resumed by Owner.` });
    return agent;
  }

  injectPrompt(agentId, prompt) {
    const agent = this.getAgent(agentId);
    if (!agent) return;
    this.addLog({ level: 'INFO', source: 'OWNER', agentId, message: `Owner gave direct order to ${agent.name}: "${prompt}"` });
    this.streamThoughts(agentId, `[OWNER DIRECTIVE]: "${prompt}". Aligning local task execution...`);
    this.updateAgent(agentId, { assignedTask: prompt, status: 'THINKING', statusMessage: 'Executing Owner directive...' });
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  waitForResume() {
    return new Promise(resolve => {
      const check = setInterval(() => {
        if (!this.isPaused) {
          clearInterval(check);
          resolve();
        }
      }, 300);
    });
  }
}
