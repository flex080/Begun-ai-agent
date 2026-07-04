import type { AgentState, StreamEvent, ToolCall, LLMMessage, AgentStatus } from '@nova/shared';
import { generateId } from '@nova/shared';
import type { AgentEvent, AgentCallback } from './types.js';

export class AgentController {
  private state: AgentState;
  private callbacks: Set<AgentCallback> = new Set();
  private abortController: AbortController | null = null;

  constructor() {
    this.state = this.createInitialState();
  }

  private createInitialState(): AgentState {
    return {
      status: 'idle',
      tasks: [],
      conversation_id: generateId(),
      messages: [],
      context: {
        memory_ids: [],
        tools_available: [],
      },
    };
  }

  getState(): AgentState {
    return { ...this.state };
  }

  subscribe(callback: AgentCallback): () => void {
    this.callbacks.add(callback);
    return () => this.callbacks.delete(callback);
  }

  private async emit(event: AgentEvent): Promise<void> {
    const promises = Array.from(this.callbacks).map((cb) => cb(event));
    await Promise.all(promises);
  }

  setStatus(status: AgentStatus): void {
    this.state.status = status;
    this.emit({ type: 'status_change', data: { status }, timestamp: Date.now() });
  }

  addMessage(message: LLMMessage): void {
    this.state.messages.push(message);
    if (message.role === 'assistant' && message.content) {
      this.emit({ type: 'message', data: message, timestamp: Date.now() });
    }
  }

  async addToolCall(toolCall: ToolCall): Promise<void> {
    this.emit({ type: 'tool_call', data: toolCall, timestamp: Date.now() });
  }

  async addToolResult(result: { tool_call_id: string; output: string; error?: string }): Promise<void> {
    this.emit({ type: 'tool_result', data: result, timestamp: Date.now() });
  }

  setCurrentTask(description: string): void {
    this.state.current_task = description;
    this.emit({ type: 'task_update', data: { description }, timestamp: Date.now() });
  }

  async abort(): Promise<void> {
    this.abortController?.abort();
    this.abortController = new AbortController();
    this.setStatus('idle');
  }

  reset(): void {
    this.state = this.createInitialState();
    this.abortController = null;
  }
}
