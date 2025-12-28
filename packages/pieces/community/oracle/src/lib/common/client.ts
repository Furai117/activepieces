import { HttpMethod, httpClient } from '@activepieces/pieces-common';
import {
  OracleConfig,
  ExecuteRequest,
  ExecutionResult,
  MemoryType,
  MemoryEntry,
  MemoryQueryResult,
  CEONotification,
  CEOStatus,
  AgentType,
} from './types';

export class OracleClient {
  private config: OracleConfig;

  constructor(config: OracleConfig) {
    this.config = config;
  }

  private get headers(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.config.apiKey}`,
      'Content-Type': 'application/json',
      ...(this.config.tenantId && { 'X-Tenant-ID': this.config.tenantId }),
    };
  }

  private url(path: string): string {
    return `${this.config.apiUrl}${path}`;
  }

  // ============================================
  // CONDUCTOR
  // ============================================

  async execute(request: ExecuteRequest): Promise<ExecutionResult> {
    const response = await httpClient.sendRequest({
      method: HttpMethod.POST,
      url: this.url('/api/v1/conductor/execute'),
      headers: this.headers,
      body: request,
    });
    return response.body as ExecutionResult;
  }

  async executeSimple(
    task: string,
    context?: Record<string, unknown>
  ): Promise<ExecutionResult> {
    const response = await httpClient.sendRequest({
      method: HttpMethod.POST,
      url: this.url('/api/v1/conductor/execute/simple'),
      headers: this.headers,
      body: { task, context },
    });
    return response.body as ExecutionResult;
  }

  async chatWithAgent(
    agentType: AgentType,
    message: string,
    includeMemory = true
  ): Promise<{ response: string; agent: AgentType }> {
    const response = await httpClient.sendRequest({
      method: HttpMethod.POST,
      url: this.url(`/api/v1/conductor/chat/${agentType}`),
      headers: this.headers,
      body: { message, include_memory: includeMemory },
    });
    return response.body as { response: string; agent: AgentType };
  }

  // ============================================
  // MEMORY
  // ============================================

  async queryMemory(
    memoryType: MemoryType,
    query: string,
    topK = 5,
    filters?: Record<string, unknown>
  ): Promise<MemoryQueryResult> {
    const response = await httpClient.sendRequest({
      method: HttpMethod.POST,
      url: this.url(`/api/v1/memory/${memoryType}/query`),
      headers: this.headers,
      body: { query, top_k: topK, filters },
    });
    return response.body as MemoryQueryResult;
  }

  async writeMemory(
    memoryType: MemoryType,
    content: string,
    options: {
      summary?: string;
      importance?: number;
      metadata?: Record<string, unknown>;
      agentId?: string;
    } = {}
  ): Promise<{ id: string }> {
    const response = await httpClient.sendRequest({
      method: HttpMethod.POST,
      url: this.url(`/api/v1/memory/${memoryType}`),
      headers: this.headers,
      body: {
        content,
        summary: options.summary,
        importance_score: options.importance ?? 0.5,
        metadata: options.metadata ?? {},
        agent_id: options.agentId,
      },
    });
    return response.body as { id: string };
  }

  async getMemory(
    memoryType: MemoryType,
    memoryId: string
  ): Promise<MemoryEntry> {
    const response = await httpClient.sendRequest({
      method: HttpMethod.GET,
      url: this.url(`/api/v1/memory/${memoryType}/${memoryId}`),
      headers: this.headers,
    });
    return response.body as MemoryEntry;
  }

  // ============================================
  // CEO
  // ============================================

  async notifyCEO(notification: CEONotification): Promise<{ status: string }> {
    const response = await httpClient.sendRequest({
      method: HttpMethod.POST,
      url: this.url('/api/v1/ceo/notify'),
      headers: this.headers,
      body: notification,
    });
    return response.body as { status: string };
  }

  async getCEOStatus(): Promise<CEOStatus> {
    const response = await httpClient.sendRequest({
      method: HttpMethod.GET,
      url: this.url('/api/v1/ceo/status'),
      headers: this.headers,
    });
    return response.body as CEOStatus;
  }

  async forceCEOThink(reason = 'manual'): Promise<{ status: string }> {
    const response = await httpClient.sendRequest({
      method: HttpMethod.POST,
      url: this.url('/api/v1/ceo/think'),
      headers: this.headers,
      queryParams: { reason },
    });
    return response.body as { status: string };
  }

  async requestGuidance(
    question: string,
    context: string,
    options?: string[]
  ): Promise<{ request_id: string }> {
    const response = await httpClient.sendRequest({
      method: HttpMethod.POST,
      url: this.url('/api/v1/ceo/request-guidance'),
      headers: this.headers,
      body: { question, context, options },
    });
    return response.body as { request_id: string };
  }

  // ============================================
  // TRAINING
  // ============================================

  async recordTrainingExample(
    task: string,
    response: string,
    outcome: 'success' | 'partial' | 'failure' = 'success',
    thinking?: string
  ): Promise<{ id: string }> {
    const result = await httpClient.sendRequest({
      method: HttpMethod.POST,
      url: this.url('/api/v1/training/examples'),
      headers: this.headers,
      body: {
        source_type: 'activepieces',
        agent_type: 'automation',
        user_input: task,
        assistant_output: response,
        thinking_content: thinking,
        outcome,
      },
    });
    return result.body as { id: string };
  }

  // ============================================
  // WEBHOOKS
  // ============================================

  async subscribeWebhook(
    webhookUrl: string,
    eventTypes: string[]
  ): Promise<{ subscription_id: string }> {
    const response = await httpClient.sendRequest({
      method: HttpMethod.POST,
      url: this.url('/api/v1/webhooks/subscribe'),
      headers: this.headers,
      body: { webhook_url: webhookUrl, event_types: eventTypes },
    });
    return response.body as { subscription_id: string };
  }

  async unsubscribeWebhook(subscriptionId: string): Promise<void> {
    await httpClient.sendRequest({
      method: HttpMethod.DELETE,
      url: this.url(`/api/v1/webhooks/${subscriptionId}`),
      headers: this.headers,
    });
  }

  // ============================================
  // LETTA
  // ============================================

  async executeLetta(
    task: string,
    context?: Record<string, unknown>
  ): Promise<{ output: string; tool_calls?: unknown[] }> {
    const response = await httpClient.sendRequest({
      method: HttpMethod.POST,
      url: this.url('/api/v1/letta/execute'),
      headers: this.headers,
      body: { task, context },
    });
    return response.body as { output: string; tool_calls?: unknown[] };
  }
}

export function createOracleClient(
  apiUrl: string,
  apiKey: string,
  tenantId?: string
): OracleClient {
  return new OracleClient({ apiUrl, apiKey, tenantId });
}
