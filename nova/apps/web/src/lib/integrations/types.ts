export type IntegrationCategory =
  | 'All'
  | 'Connected'
  | 'Productivity'
  | 'Development'
  | 'Communication'
  | 'Cloud'
  | 'Finance'
  | 'AI Models'
  | 'Storage'
  | 'Marketing'
  | 'Design';

export type ConnectionStatus = 'connected' | 'not_connected' | 'connecting' | 'error';

export interface IntegrationAction {
  id: string;
  name: string;
  description: string;
}

export interface IntegrationPermission {
  id: string;
  name: string;
  description: string;
  optional?: boolean;
}

export interface IntegrationAuth {
  type: 'oauth' | 'api_key' | 'basic';
  docsUrl?: string;
}

export interface IntegrationUsage {
  totalRequests: number;
  lastUsed: number | null;
  requestsToday: number;
  errors: number;
}

export interface IntegrationLog {
  id: string;
  action: string;
  status: 'success' | 'error' | 'pending';
  timestamp: number;
  details?: string;
}

export interface Integration {
  id: string;
  name: string;
  description: string;
  category: Exclude<IntegrationCategory, 'All' | 'Connected'>;
  icon: string;
  color: string;
  status: ConnectionStatus;
  permissions: IntegrationPermission[];
  actions: IntegrationAction[];
  auth: IntegrationAuth;
  capabilities: string[];
  usage?: IntegrationUsage;
  logs?: IntegrationLog[];
  lastSynced?: number | null;
  tokenExpiry?: number | null;
}

export interface IntegrationState {
  integrations: Integration[];
  connected: string[];
  searchQuery: string;
  activeCategory: IntegrationCategory;
  selectedIntegration: Integration | null;
  modalOpen: boolean;
}
