import type { LLMConfig, ChatCompletionOptions, LLMProviderInterface } from './types.js';
import type { StreamEvent, ToolCall } from '@nova/shared';

export class GrokProvider implements LLMProviderInterface {
  readonly name = 'grok' as const;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
  }

  validateConfig(): boolean {
    return !!this.config.apiKey;
  }

  async *chat(options: ChatCompletionOptions): AsyncIterable<StreamEvent> {
    const response = await fetch(`${this.config.baseUrl || 'https://api.x.ai/v1'}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model || 'grok-3',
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
        max_tokens: options.maxTokens ?? this.config.maxTokens ?? 8192,
        temperature: options.temperature ?? this.config.temperature ?? 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      yield { type: 'error', data: { message: `Grok API error: ${response.status} - ${error}` }, timestamp: Date.now() };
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
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') {
            yield { type: 'complete', data: null, timestamp: Date.now() };
            return;
          }

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta;
            const finishReason = parsed.choices?.[0]?.finish_reason;

            if (delta?.content) {
              yield {
                type: 'message',
                data: { content: delta.content, role: 'assistant' },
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

            if (finishReason) {
              yield { type: 'complete', data: { finish_reason: finishReason }, timestamp: Date.now() };
            }
          } catch {
            // skip malformed JSON
          }
        }
      }
    } else {
      const data = await response.json();
      const message = data.choices?.[0]?.message;
      if (message?.content) {
        yield { type: 'message', data: { content: message.content, role: 'assistant' }, timestamp: Date.now() };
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
