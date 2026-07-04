export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'failed' | 'skipped';

export interface PlanTask {
  id: string;
  description: string;
  status: TaskStatus;
  dependencies: string[];
  result?: string;
  error?: string;
  startedAt?: number;
  completedAt?: number;
}

export interface Plan {
  id: string;
  objective: string;
  tasks: PlanTask[];
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  createdAt: number;
  updatedAt: number;
}

export interface PlannerStrategy {
  decompose(objective: string): Promise<PlanTask[]>;
}
