import type { LLMMessage, ToolCall } from '@nova/shared';
import { chat } from '@nova/llm';
import type { AgentOptions, AgentEvent } from './types.js';
import { AgentController } from './controller.js';
import { ContextBuilder } from './context.js';

const SYSTEM_PROMPT = `You are BEGUN, an autonomous AI engineering assistant. You have access to tools to accomplish tasks.

When given a task:
1. First, analyze the task and create a plan using the planner tool
2. Execute each step in the plan
3. Use the appropriate tools for each step
4. Report progress and results

Available tools will be provided in the context.`;

export class Agent {
  private controller: AgentController;
  private contextBuilder: ContextBuilder;
  private options: AgentOptions;
  private running = false;

  constructor(options: AgentOptions) {
    this.options = options;
    this.controller = new AgentController();
    this.contextBuilder = new ContextBuilder(options.memory);
  }

  getController(): AgentController {
    return this.controller;
  }

  subscribe(callback: (event: AgentEvent) => void): () => void {
    return this.controller.subscribe(callback);
  }

  async run(input: string): Promise<void> {
    if (this.running) throw new Error('Agent is already running');
    this.running = true;
    this.controller.reset();

    try {
      this.controller.setStatus('thinking');
      this.controller.addMessage({ role: 'user', content: input });

      const maxIterations = this.options.maxIterations || 10;
      const conversation: LLMMessage[] = [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: input },
      ];

      for (let i = 0; i < maxIterations; i++) {
        this.controller.setCurrentTask(`Iteration ${i + 1}/${maxIterations}`);

        const context = this.controller.getState().context;
        context.tools_available = this.options.tools.getAvailableTools();
        const messages = await this.contextBuilder.buildContext(conversation, context);

        const stream = chat(this.options.llmConfig, {
          messages,
          tools: this.options.tools.getAllDefinitions(),
          stream: true,
        });

        let content = '';
        const toolCalls: ToolCall[] = [];

        for await (const event of stream) {
          switch (event.type) {
            case 'message': {
              const d = event.data as { content: string };
              content += d.content;
              this.controller.addMessage({ role: 'assistant', content });
              break;
            }
            case 'tool_call': {
              toolCalls.push(event.data as ToolCall);
              this.controller.setStatus('executing');
              await this.controller.addToolCall(event.data as ToolCall);
              break;
            }
            case 'error': {
              this.controller.setStatus('error');
              this.controller.addMessage({ role: 'assistant', content: `Error: ${JSON.stringify(event.data)}` });
              return;
            }
          }
        }

        if (toolCalls.length === 0) {
          if (content) {
            conversation.push({ role: 'assistant', content });
          }
          this.controller.setStatus('completed');
          return;
        }

        conversation.push({ role: 'assistant', content, tool_calls: toolCalls });

        for (const tc of toolCalls) {
          let args: Record<string, unknown>;
          try { args = JSON.parse(tc.function.arguments); } catch { args = {}; }

          const result = await this.options.tools.execute(tc.function.name as never, args);

          this.controller.addToolResult({
            tool_call_id: tc.id,
            output: result.output,
            error: result.error,
          });

          conversation.push({
            role: 'tool',
            content: result.error || result.output,
            tool_call_id: tc.id,
            name: tc.function.name,
          });
        }

        this.controller.setStatus('thinking');
      }

      this.controller.addMessage({ role: 'assistant', content: 'Max iterations reached. Task may be incomplete.' });
      this.controller.setStatus('completed');
    } catch (err) {
      this.controller.setStatus('error');
      this.controller.addMessage({
        role: 'assistant',
        content: `Error: ${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      this.running = false;
    }
  }

  async abort(): Promise<void> {
    await this.controller.abort();
    this.running = false;
  }

  isRunning(): boolean {
    return this.running;
  }
}
