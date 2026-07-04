import type { LLMMessage, LLMProvider, ToolDefinition, StreamEvent } from '@nova/shared';

export interface LLMConfig {
  provider: LLMProvider;
  apiKey: string;
  model: string;
  baseUrl?: string;
  maxTokens?: number;
  temperature?: number;
  topP?: number;
  fallback?: LLMConfig;
}

export interface ChatCompletionOptions {
  messages: LLMMessage[];
  tools?: ToolDefinition[];
  stream?: boolean;
  maxTokens?: number;
  temperature?: number;
}

export interface LLMProviderInterface {
  readonly name: LLMProvider;
  chat(options: ChatCompletionOptions): AsyncIterable<StreamEvent>;
  validateConfig(): boolean;
}
