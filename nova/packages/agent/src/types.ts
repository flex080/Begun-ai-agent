import type { AgentStatus, AgentState, LLMMessage, ToolCall, ToolResult } from '@nova/shared';
import type { Planner } from '@nova/planner';
import type { ToolRegistry } from '@nova/tools';
import type { LocalMemoryStore } from '@nova/memory';
import type { LLMConfig } from '@nova/llm';

export interface AgentOptions {
  llmConfig: LLMConfig;
  tools: ToolRegistry;
  planner: Planner;
  memory: LocalMemoryStore;
  workspaceRoot?: string;
  maxIterations?: number;
}

export interface AgentEvent {
  type: 'message' | 'status_change' | 'tool_call' | 'tool_result' | 'task_update' | 'error';
  data: unknown;
  timestamp: number;
}

export type AgentCallback = (event: AgentEvent) => void | Promise<void>;
