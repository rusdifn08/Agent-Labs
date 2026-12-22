/**
 * OpenInference & OpenTelemetry (OTel) Telemetry Tracer
 * Tracks semantic spans: AGENT, LLM, TOOL based on OpenInference specifications.
 */

class TelemetryTracer {
  constructor() {
    this.spans = [];
    this.maxSpans = 200;
    this.totalPromptTokens = 1278000;
    this.totalCompletionTokens = 255400;
    this.totalCostUsd = 5.16;
    this.latencies = [320, 410, 290, 450, 380, 520, 280, 310];
  }

  createSpan({
    agentId,
    agentName,
    spanType = 'AGENT', // 'AGENT' | 'LLM' | 'TOOL'
    name,
    parentSpanId = null,
    attributes = {},
    status = 'OK'
  }) {
    const spanId = 'span-' + Math.random().toString(36).substring(2, 9);
    const startTime = Date.now();

    const span = {
      spanId,
      parentSpanId,
      agentId,
      agentName,
      spanType,
      name,
      startTime,
      endTime: null,
      durationMs: null,
      status,
      attributes: {
        'openinference.span.kind': spanType,
        ...attributes
      }
    };

    return span;
  }

  finishSpan(span, { output = null, status = 'OK', promptTokens = 0, completionTokens = 0, model = 'gpt-4o' } = {}) {
    span.endTime = Date.now();
    span.durationMs = Math.max(1, span.endTime - span.startTime);
    span.status = status;

    if (span.spanType === 'LLM') {
      span.attributes['llm.model_name'] = model;
      span.attributes['llm.token_count.prompt'] = promptTokens;
      span.attributes['llm.token_count.completion'] = completionTokens;
      span.attributes['llm.token_count.total'] = promptTokens + completionTokens;
      
      this.totalPromptTokens += promptTokens;
      this.totalCompletionTokens += completionTokens;

      // Approximate cost calc ($2.50 per 1M prompt, $10 per 1M completion)
      const cost = (promptTokens * 0.0000025) + (completionTokens * 0.00001);
      this.totalCostUsd += cost;
      span.attributes['llm.cost_usd'] = parseFloat(cost.toFixed(5));
      this.latencies.push(span.durationMs);
      if (this.latencies.length > 50) this.latencies.shift();
    } else if (span.spanType === 'TOOL') {
      span.attributes['tool.output'] = output;
      span.attributes['tool.status'] = status;
    }

    this.spans.unshift(span);
    if (this.spans.length > this.maxSpans) {
      this.spans.pop();
    }

    return span;
  }

  getMetrics() {
    const avgLatency = this.latencies.length > 0
      ? Math.round(this.latencies.reduce((a, b) => a + b, 0) / this.latencies.length)
      : 340;
    
    // Calculate P95 latency
    const sortedLatencies = [...this.latencies].sort((a, b) => a - b);
    const p95Index = Math.floor(sortedLatencies.length * 0.95);
    const p95Latency = sortedLatencies[p95Index] || avgLatency;

    return {
      totalTokens: this.totalPromptTokens + this.totalCompletionTokens,
      promptTokens: this.totalPromptTokens,
      completionTokens: this.totalCompletionTokens,
      totalCostUsd: parseFloat(this.totalCostUsd.toFixed(3)),
      avgLatencyMs: avgLatency,
      p95LatencyMs: p95Latency,
      totalSpansCount: this.spans.length,
      recentSpans: this.spans.slice(0, 30)
    };
  }

  getAgentSpans(agentId) {
    return this.spans.filter(s => s.agentId === agentId);
  }
}

export const telemetryTracer = new TelemetryTracer();
