import type { StreamEvent } from '@nova/shared';

export class AgentWebSocket {
  private ws: WebSocket | null = null;
  private handlers: Map<string, Set<(data: unknown) => void>> = new Map();
  private url: string;

  constructor(url: string) {
    this.url = url;
  }

  connect(): void {
    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      this.emit('connected', null);
    };

    this.ws.onmessage = (event) => {
      try {
        const parsed: StreamEvent = JSON.parse(event.data);
        this.emit(parsed.type, parsed.data);
      } catch {
        this.emit('raw', event.data);
      }
    };

    this.ws.onclose = () => {
      this.emit('disconnected', null);
      this.ws = null;
    };

    this.ws.onerror = (err) => {
      this.emit('error', err);
    };
  }

  send(message: Record<string, unknown>): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  on(event: string, handler: (data: unknown) => void): void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(handler);
  }

  off(event: string, handler: (data: unknown) => void): void {
    this.handlers.get(event)?.delete(handler);
  }

  private emit(event: string, data: unknown): void {
    this.handlers.get(event)?.forEach((handler) => handler(data));
  }

  disconnect(): void {
    this.ws?.close();
    this.ws = null;
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}
