/** Caps how many model calls are made per hour, so a flood of requests cannot run up the AI bill. */

import type { Plan } from '../../shared/schemas';
import type { AdviceContext, AiService } from './aiService';

/** Thrown when the hourly allowance is used up; the app answers with the offline advisor instead. */
export class AiBudgetExceededError extends Error {
  constructor(max: number) {
    super(`AI call budget of ${max} per window used up`);
  }
}

/** Settings for {@link BudgetedAiService}. */
export interface BudgetOptions {
  /** Model calls allowed per window. */
  maxCalls?: number;
  /** Length of the window in milliseconds (default: one hour). */
  windowMs?: number;
  now?: () => number;
}

/** Decorator: each plan or chat call spends one unit; calls beyond the allowance are refused before reaching the model. */
export class BudgetedAiService implements AiService {
  private calls: number[] = [];
  private readonly maxCalls: number;
  private readonly windowMs: number;
  private readonly now: () => number;

  constructor(
    private readonly inner: AiService,
    options: BudgetOptions = {},
  ) {
    this.maxCalls = options.maxCalls ?? 300;
    this.windowMs = options.windowMs ?? 3_600_000;
    this.now = options.now ?? Date.now;
  }

  get name(): AiService['name'] {
    return this.inner.name;
  }

  private spend(): void {
    const time = this.now();
    this.calls = this.calls.filter((at) => time - at < this.windowMs);
    if (this.calls.length >= this.maxCalls) throw new AiBudgetExceededError(this.maxCalls);
    this.calls.push(time);
  }

  async generatePlan(ctx: AdviceContext): Promise<Plan> {
    this.spend();
    return this.inner.generatePlan(ctx);
  }

  async chat(ctx: AdviceContext, message: string): Promise<string> {
    this.spend();
    return this.inner.chat(ctx, message);
  }
}
