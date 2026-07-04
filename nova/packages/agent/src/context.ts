import type { AgentContext, LLMMessage } from '@nova/shared';
import type { LocalMemoryStore } from '@nova/memory';

export class ContextBuilder {
  private memory: LocalMemoryStore;
  private maxMessages = 50;

  constructor(memory: LocalMemoryStore) {
    this.memory = memory;
  }

  async buildContext(messages: LLMMessage[], context: AgentContext): Promise<LLMMessage[]> {
    const systemMessage = await this.buildSystemMessage(context);
    const relevantMemory = await this.memory.search(context.project_root || '', 5);
    const memoryContext = relevantMemory.map((m) => ({
      role: 'system' as const,
      content: `[Memory] ${m.type}: ${m.content}`,
    }));

    const recentMessages = messages.slice(-this.maxMessages);

    return [systemMessage, ...memoryContext, ...recentMessages];
  }

  private async buildSystemMessage(context: AgentContext): Promise<LLMMessage> {
    const parts = [
      'You are BEGUN, an autonomous AI engineering assistant.',
      'You can plan, research, write code, run commands, browse the web, and manage projects.',
      'When given a task, analyze it, create a plan, and execute step by step.',
      'Use the tools available to you to accomplish the objective.',
      'Always show your thinking and progress to the user.',
      '',
      'Available tools:',
      ...(context.tools_available || []).map((t) => `- ${t}`),
    ];

    if (context.project_root) {
      parts.push('', `Current workspace: ${context.project_root}`);
    }

    return { role: 'system', content: parts.join('\n') };
  }

  async addMemory(entry: { type: string; content: string; metadata?: Record<string, unknown> }): Promise<void> {
    await this.memory.save({
      type: entry.type as never,
      content: entry.content,
      metadata: entry.metadata || {},
      expires_at: undefined,
    });
  }
}
