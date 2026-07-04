export type LLMProvider = 'grok' | 'openai' | 'anthropic' | 'gemini' | 'openrouter' | 'ollama';

export type LLMRole = 'system' | 'user' | 'assistant' | 'tool';

export interface LLMMessage {
  role: LLMRole;
  content: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  name?: string;
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface ToolResult {
  tool_call_id: string;
  output: string;
  error?: string;
}

export type AgentStatus = 'idle' | 'thinking' | 'executing' | 'waiting_input' | 'error' | 'completed';

export interface AgentState {
  status: AgentStatus;
  current_task?: string;
  tasks: TaskStep[];
  conversation_id: string;
  messages: LLMMessage[];
  context: AgentContext;
}

export interface AgentContext {
  workspace_id?: string;
  project_root?: string;
  memory_ids: string[];
  tools_available: string[];
}

export interface TaskStep {
  id: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  result?: string;
  started_at?: number;
  completed_at?: number;
}

export type BrowserAction =
  | 'navigate'
  | 'click'
  | 'type'
  | 'select'
  | 'screenshot'
  | 'extract'
  | 'scroll'
  | 'wait'
  | 'evaluate';

export interface BrowserCommand {
  action: BrowserAction;
  target?: string;
  value?: string;
  url?: string;
  selector?: string;
  script?: string;
}

export interface BrowserResult {
  success: boolean;
  data?: string;
  screenshot?: string;
  url?: string;
  title?: string;
  error?: string;
}

export type ToolName =
  | 'read_file'
  | 'write_file'
  | 'edit_file'
  | 'search_files'
  | 'list_files'
  | 'execute_command'
  | 'git_command'
  | 'browser_action'
  | 'memory_store'
  | 'memory_retrieve'
  | 'web_search';

export interface WorkspaceConfig {
  id: string;
  name: string;
  root_path: string;
  created_at: number;
  updated_at: number;
  settings: Record<string, unknown>;
}

export interface MemoryEntry {
  id: string;
  type: 'preference' | 'project_summary' | 'conversation' | 'command' | 'workspace_setting';
  content: string;
  metadata: Record<string, unknown>;
  timestamp: number;
  expires_at?: number;
}

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  tools: ToolDefinition[];
  config_schema?: Record<string, unknown>;
}

export interface StreamEvent {
  type: 'message' | 'status' | 'tool_call' | 'tool_result' | 'error' | 'complete';
  data: unknown;
  timestamp: number;
}

export interface APIConfig {
  host: string;
  port: number;
  cors_origins: string[];
}
