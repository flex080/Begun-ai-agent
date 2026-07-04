const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API Error: ${res.status} ${body}`);
  }
  return res.json();
}

export function getWebSocketUrl(path: string): string {
  const base = API_BASE.replace(/^http/, 'ws');
  return `${base}${path}`;
}

export type SettingsData = {
  provider: string;
  model: string;
  api_key: string;
  auto_save: boolean;
  dark_mode: boolean;
  auto_execute: boolean;
  stream_responses: boolean;
};

export async function getSettings(): Promise<SettingsData> {
  return apiFetch<SettingsData>('/api/settings/');
}

export async function updateSettings(settings: SettingsData): Promise<SettingsData> {
  return apiFetch<SettingsData>('/api/settings/', {
    method: 'PUT',
    body: JSON.stringify(settings),
  });
}

export type ConversationMeta = {
  id: string;
  title: string;
  message_count: number;
  created_at: number;
  updated_at: number;
};

export type Conversation = {
  id: string;
  title: string;
  messages: Array<{ role: string; content: string }>;
  created_at: number;
  updated_at: number;
};

export async function listConversations(): Promise<ConversationMeta[]> {
  return apiFetch<ConversationMeta[]>('/api/conversations/');
}

export async function getConversation(id: string): Promise<Conversation> {
  return apiFetch<Conversation>(`/api/conversations/${id}`);
}

export async function deleteConversation(id: string): Promise<{ status: string }> {
  return apiFetch<{ status: string }>(`/api/conversations/${id}`, { method: 'DELETE' });
}

export type PluginInfo = {
  id: string;
  name: string;
  description: string;
  status: string;
  version: string;
  docs_url?: string;
};

export type PluginList = {
  builtin: PluginInfo[];
  external: PluginInfo[];
};

export async function listPlugins(): Promise<PluginList> {
  return apiFetch<PluginList>('/api/plugins/');
}
