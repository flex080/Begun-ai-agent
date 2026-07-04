import type { MemoryEntry } from '@nova/shared';

export interface MemoryStore {
  save(entry: Omit<MemoryEntry, 'id' | 'timestamp'>): Promise<MemoryEntry>;
  get(id: string): Promise<MemoryEntry | null>;
  search(query: string, limit?: number): Promise<MemoryEntry[]>;
  delete(id: string): Promise<boolean>;
  list(type?: string, limit?: number): Promise<MemoryEntry[]>;
  clear(): Promise<void>;
}
