import type { LLMProvider } from '@nova/shared';
import type { LLMConfig, ChatCompletionOptions, LLMProviderInterface } from './types.js';
import type { StreamEvent } from '@nova/shared';
import { GrokProvider } from './grok.js';
import { OllamaProvider } from './ollama.js';

const providerRegistry: Record<string, new (config: LLMConfig) => LLMProviderInterface> = {
  grok: GrokProvider,
  ollama: OllamaProvider,
};

export function registerProvider(name: string, provider: new (config: LLMConfig) => LLMProviderInterface): void {
  providerRegistry[name] = provider;
}

export function createProvider(config: LLMConfig): LLMProviderInterface {
  const Provider = providerRegistry[config.provider];
  if (!Provider) {
    throw new Error(`Unsupported LLM provider: ${config.provider}`);
  }
  return new Provider(config);
}

export function getAvailableProviders(): LLMProvider[] {
  return Object.keys(providerRegistry) as LLMProvider[];
}

export async function* chat(
  config: LLMConfig,
  options: ChatCompletionOptions
): AsyncIterable<StreamEvent> {
  const provider = createProvider(config);
  const stream = provider.chat(options);
  for await (const event of stream) {
    if (event.type === 'error' && config.fallback) {
      yield { type: 'status', data: { status: `Primary provider failed, trying fallback: ${config.fallback.provider}` }, timestamp: Date.now() };
      const fallbackProvider = createProvider(config.fallback);
      const fallbackStream = fallbackProvider.chat(options);
      for await (const fallbackEvent of fallbackStream) {
        yield fallbackEvent;
      }
      return;
    }
    yield event;
  }
}
