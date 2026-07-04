import type { LLMConfig, ChatCompletionOptions, LLMProviderInterface } from './types.js';
import type { StreamEvent, ToolCall } from '@nova/shared';

export class OllamaProvider implements LLMProviderInterface {
  readonly name = 'ollama' as const;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
  }

  validateConfig(): boolean {
    return true;
  }

  async *chat(options: ChatCompletionOptions): AsyncIterable<StreamEvent> {
    const baseUrl = this.config.baseUrl || 'http://localhost:11434';
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.config.model || 'llama3.2',
        messages: options.messages.map((m) => ({
          role: m.role,
          content: m.content,
          tool_calls: m.tool_calls,
          tool_call_id: m.tool_call_id,
          name: m.name,
        })),
        tools: options.tools?.map((t) => ({
          type: 'function',
          function: {
            name: t.name,
            description: t.description,
            parameters: t.parameters,
          },
        })),
        stream: options.stream ?? true,
        options: {
          temperature: options.temperature ?? this.config.temperature ?? 0.7,
          num_predict: options.maxTokens ?? this.config.maxTokens ?? 8192,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      yield { type: 'error', data: { message: `Ollama API error: ${response.status} - ${error}` }, timestamp: Date.now() };
      return;
    }

    if (options.stream ?? true) {
      const reader = response.body?.getReader();
      if (!reader) {
        yield { type: 'error', data: { message: 'No response body' }, timestamp: Date.now() };
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;

          try {
            const parsed = JSON.parse(line);
            const delta = parsed.message;

            if (delta?.content) {
              yield {
                type: 'message',
                data: { content: delta.content, role: delta.role || 'assistant' },
                timestamp: Date.now(),
              };
            }

            if (delta?.tool_calls) {
              for (const tc of delta.tool_calls) {
                yield {
                  type: 'tool_call',
                  data: tc as ToolCall,
                  timestamp: Date.now(),
                };
              }
            }

            if (parsed.done) {
              yield { type: 'complete', data: null, timestamp: Date.now() };
            }
          } catch {
            // skip malformed JSON
          }
        }
      }
    } else {
      const data = await response.json();
      const message = data.message;
      if (message?.content) {
        yield { type: 'message', data: { content: message.content, role: message.role || 'assistant' }, timestamp: Date.now() };
      }
      if (message?.tool_calls) {
        for (const tc of message.tool_calls) {
          yield { type: 'tool_call', data: tc as ToolCall, timestamp: Date.now() };
        }
      }
      yield { type: 'complete', data: null, timestamp: Date.now() };
    }
  }
}
