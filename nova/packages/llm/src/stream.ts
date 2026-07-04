import type { StreamEvent } from '@nova/shared';

export class StreamProcessor {
  private buffer: string[] = [];
  private onMessage?: (content: string) => void;
  private onToolCall?: (toolCall: unknown) => void;
  private onError?: (error: unknown) => void;
  private onComplete?: () => void;
  private onStatus?: (status: string) => void;

  on(event: 'message', handler: (content: string) => void): void;
  on(event: 'tool_call', handler: (toolCall: unknown) => void): void;
  on(event: 'error', handler: (error: unknown) => void): void;
  on(event: 'complete', handler: () => void): void;
  on(event: 'status', handler: (status: string) => void): void;
  on(event: string, handler: unknown): void {
    switch (event) {
      case 'message': this.onMessage = handler as (content: string) => void; break;
      case 'tool_call': this.onToolCall = handler as (toolCall: unknown) => void; break;
      case 'error': this.onError = handler as (error: unknown) => void; break;
      case 'complete': this.onComplete = handler as () => void; break;
      case 'status': this.onStatus = handler as (status: string) => void; break;
    }
  }

  async process(stream: AsyncIterable<StreamEvent>): Promise<string> {
    let fullContent = '';
    for await (const event of stream) {
      switch (event.type) {
        case 'message': {
          const content = (event.data as { content: string }).content;
          fullContent += content;
          this.onMessage?.(content);
          break;
        }
        case 'tool_call':
          this.onToolCall?.(event.data);
          break;
        case 'error':
          this.onError?.(event.data);
          throw new Error(`Stream error: ${JSON.stringify(event.data)}`);
        case 'complete':
          this.onComplete?.();
          break;
        case 'status':
          this.onStatus?.((event.data as { status: string }).status);
          break;
      }
    }
    return fullContent;
  }

  getBuffer(): string[] {
    return this.buffer;
  }
}
