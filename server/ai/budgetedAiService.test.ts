import { describe, expect, it, vi } from 'vitest';
import { AiBudgetExceededError, BudgetedAiService } from './budgetedAiService';
import type { AdviceContext, AiService } from './aiService';
import type { Plan } from '../../shared/schemas';

const ctx = {} as AdviceContext;
const plan = { summary: 'ok' } as Plan;

function inner(): AiService {
  return { name: 'gemini', generatePlan: vi.fn(async () => plan), chat: vi.fn(async () => 'hi') };
}

describe('BudgetedAiService', () => {
  it('passes calls through and reports the wrapped name', async () => {
    const wrapped = new BudgetedAiService(inner(), { maxCalls: 5 });
    expect(wrapped.name).toBe('gemini');
    expect(await wrapped.chat(ctx, 'q')).toBe('hi');
    expect((await wrapped.generatePlan(ctx)).summary).toBeTruthy();
  });

  it('refuses calls past the allowance without reaching the model, then recovers when the window passes', async () => {
    let time = 0;
    const model = inner();
    const wrapped = new BudgetedAiService(model, { maxCalls: 2, windowMs: 1000, now: () => time });
    await wrapped.chat(ctx, 'a');
    await wrapped.chat(ctx, 'b');
    await expect(wrapped.chat(ctx, 'c')).rejects.toBeInstanceOf(AiBudgetExceededError);
    await expect(wrapped.generatePlan(ctx)).rejects.toThrow('budget of 2');
    expect(model.chat).toHaveBeenCalledTimes(2);
    time = 1500;
    expect(await wrapped.chat(ctx, 'd')).toBe('hi');
  });

  it('defaults to 300 calls an hour', async () => {
    const wrapped = new BudgetedAiService(inner());
    for (let i = 0; i < 300; i++) await wrapped.chat(ctx, 'x');
    await expect(wrapped.chat(ctx, 'x')).rejects.toBeInstanceOf(AiBudgetExceededError);
  });
});
