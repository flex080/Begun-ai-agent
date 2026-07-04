import { generateId, timestamp } from '@nova/shared';
import type { Plan, PlanTask, TaskStatus, PlannerStrategy } from './types.js';

export class Planner {
  private plans: Map<string, Plan> = new Map();
  private strategy: PlannerStrategy;

  constructor(strategy?: PlannerStrategy) {
    this.strategy = strategy ?? new DefaultStrategy();
  }

  async createPlan(objective: string): Promise<Plan> {
    const tasks = await this.strategy.decompose(objective);
    const plan: Plan = {
      id: generateId(),
      objective,
      tasks,
      status: 'pending',
      createdAt: timestamp(),
      updatedAt: timestamp(),
    };
    this.plans.set(plan.id, plan);
    return plan;
  }

  getPlan(id: string): Plan | undefined {
    return this.plans.get(id);
  }

  async updateTaskStatus(planId: string, taskId: string, status: TaskStatus, result?: string, error?: string): Promise<void> {
    const plan = this.plans.get(planId);
    if (!plan) throw new Error(`Plan '${planId}' not found`);
    const task = plan.tasks.find((t) => t.id === taskId);
    if (!task) throw new Error(`Task '${taskId}' not found`);

    task.status = status;
    task.result = result;
    task.error = error;
    if (status === 'in_progress') task.startedAt = timestamp();
    if (status === 'completed' || status === 'failed') task.completedAt = timestamp();
    plan.updatedAt = timestamp();

    plan.status = this.getPlanStatus(plan);
  }

  getNextPendingTasks(planId: string): PlanTask[] {
    const plan = this.plans.get(planId);
    if (!plan) return [];

    return plan.tasks.filter((task) => {
      if (task.status !== 'pending') return false;
      return task.dependencies.every((depId) => {
        const dep = plan.tasks.find((t) => t.id === depId);
        return dep?.status === 'completed';
      });
    });
  }

  getAllPlans(): Plan[] {
    return Array.from(this.plans.values());
  }

  private getPlanStatus(plan: Plan): Plan['status'] {
    const allDone = plan.tasks.every((t) => t.status === 'completed' || t.status === 'skipped');
    const anyFailed = plan.tasks.some((t) => t.status === 'failed');
    const anyInProgress = plan.tasks.some((t) => t.status === 'in_progress');

    if (allDone) return 'completed';
    if (anyFailed) return 'failed';
    if (anyInProgress) return 'in_progress';
    return 'pending';
  }
}

export class DefaultStrategy implements PlannerStrategy {
  async decompose(objective: string): Promise<PlanTask[]> {
    const id = () => generateId();
    return [
      { id: id(), description: `Analyze: ${objective}`, status: 'pending', dependencies: [] },
      { id: id(), description: 'Plan approach and gather requirements', status: 'pending', dependencies: [] },
      { id: id(), description: 'Execute implementation', status: 'pending', dependencies: [] },
      { id: id(), description: 'Verify and test results', status: 'pending', dependencies: [] },
      { id: id(), description: 'Finalize and report', status: 'pending', dependencies: [] },
    ];
  }
}
