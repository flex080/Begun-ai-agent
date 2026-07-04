import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import type { MemoryEntry } from '@nova/shared';
import type { MemoryStore } from './types.js';
import { generateId, timestamp } from '@nova/shared';

export class LocalMemoryStore implements MemoryStore {
  private filePath: string;
  private cache: MemoryEntry[] = [];

  constructor(storageDir: string) {
    this.filePath = path.join(storageDir, 'memory.json');
  }

  async init(): Promise<void> {
    try {
      const data = await fs.readFile(this.filePath, 'utf-8');
      this.cache = JSON.parse(data);
    } catch {
      this.cache = [];
      await this.persist();
    }
  }

  async save(entry: Omit<MemoryEntry, 'id' | 'timestamp'>): Promise<MemoryEntry> {
    const newEntry: MemoryEntry = {
      ...entry,
      id: generateId(),
      timestamp: timestamp(),
    } as MemoryEntry;
    this.cache.push(newEntry);
    this.cache = this.cache.filter((e) => !e.expires_at || e.expires_at > timestamp());
    await this.persist();
    return newEntry;
  }

  async get(id: string): Promise<MemoryEntry | null> {
    return this.cache.find((e) => e.id === id) || null;
  }

  async search(query: string, limit = 10): Promise<MemoryEntry[]> {
    const lower = query.toLowerCase();
    return this.cache
      .filter((e) => e.content.toLowerCase().includes(lower) || e.type.toLowerCase().includes(lower))
      .slice(0, limit);
  }

  async delete(id: string): Promise<boolean> {
    const idx = this.cache.findIndex((e) => e.id === id);
    if (idx === -1) return false;
    this.cache.splice(idx, 1);
    await this.persist();
    return true;
  }

  async list(type?: string, limit = 50): Promise<MemoryEntry[]> {
    let entries = this.cache;
    if (type) entries = entries.filter((e) => e.type === type);
    return entries.slice(0, limit);
  }

  async clear(): Promise<void> {
    this.cache = [];
    await this.persist();
  }

  private async persist(): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(this.cache, null, 2), 'utf-8');
  }
}
