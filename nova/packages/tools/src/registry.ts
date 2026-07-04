import type { ToolName, ToolDefinition, ToolResult } from '@nova/shared';

export type ToolHandler = (args: Record<string, unknown>) => Promise<ToolResult>;

export class ToolRegistry {
  private tools: Map<ToolName, { definition: ToolDefinition; handler: ToolHandler }> = new Map();

  register(name: ToolName, definition: ToolDefinition, handler: ToolHandler): void {
    this.tools.set(name, { definition, handler });
  }

  get(name: ToolName): { definition: ToolDefinition; handler: ToolHandler } | undefined {
    return this.tools.get(name);
  }

  getAllDefinitions(): ToolDefinition[] {
    return Array.from(this.tools.values()).map((t) => t.definition);
  }

  async execute(name: ToolName, args: Record<string, unknown>): Promise<ToolResult> {
    const tool = this.tools.get(name);
    if (!tool) {
      return {
        tool_call_id: '',
        output: '',
        error: `Tool '${name}' not found`,
      };
    }
    try {
      return await tool.handler(args);
    } catch (err) {
      return {
        tool_call_id: '',
        output: '',
        error: `Tool '${name}' error: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  getAvailableTools(): ToolName[] {
    return Array.from(this.tools.keys());
  }
}
