/** POST /api/plan: live air, impacts, and an advisor-written plan for one household or group. */

import type { RequestHandler } from 'express';
import { categorizeAqi } from '../../shared/aqi';
import type { Plan, PlanResponse, Profile } from '../../shared/schemas';
import type { AdviceContext, AiService } from '../ai/aiService';
import { buildContext } from '../context';
import type { AppDeps } from '../deps';
import { reason } from '../middleware/errors';
import { FALLBACK } from './advice';

/** The plan, and which advisor wrote it. */
interface Advised {
  plan: Plan;
  source: AiService;
}

/** Asks the configured advisor; if it fails for any reason the offline advisor answers instead. */
async function adviseWithFallback(ai: AiService, ctx: AdviceContext): Promise<Advised> {
  try {
    return { plan: await ai.generatePlan(ctx), source: ai };
  } catch (err) {
    console.warn(`[ai] ${ai.name} failed, using rule-based advisor:`, reason(err));
    return { plan: await FALLBACK.generatePlan(ctx), source: FALLBACK };
  }
}

/** Joins the engine's numbers and the advisor's words into the response the page shows. */
function toResponse(profile: Profile, ctx: AdviceContext, { plan, source }: Advised): PlanResponse {
  return {
    audience: profile.audience,
    air: ctx.air,
    category: categorizeAqi(ctx.air.usAqi),
    risk: ctx.risk,
    forecast: ctx.forecast,
    impacts: ctx.impacts,
    totals: ctx.totals,
    plan,
    aiSource: source.name,
  };
}

/** Builds the route handler. A failed air lookup is a 502 that tells the visitor how to carry on. */
export function planHandler(deps: Pick<AppDeps, 'ai' | 'air'>): RequestHandler {
  return async (req, res, next) => {
    const profile = req.body as Profile;
    try {
      let ctx: AdviceContext;
      try {
        ctx = await buildContext(profile, deps.air);
      } catch (err) {
        res.status(502).json({
          error: `Could not get air quality for "${profile.city}". Check the place name, or enter today's AQI manually.`,
          detail: reason(err) ?? 'Unknown error',
        });
        return;
      }
      res.json(toResponse(profile, ctx, await adviseWithFallback(deps.ai, ctx)));
    } catch (err) {
      next(err);
    }
  };
}
