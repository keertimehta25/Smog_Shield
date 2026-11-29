/** POST /api/chat: a follow-up question answered with the same facts as the plan. */

import type { RequestHandler } from 'express';
import type { Profile } from '../../shared/schemas';
import type { AdviceContext } from '../ai/aiService';
import { buildContext } from '../context';
import type { AppDeps } from '../deps';
import { reason } from '../middleware/errors';
import { FALLBACK } from './advice';

/** Builds the route handler. If the advisor fails, the offline advisor answers and says so. */
export function chatHandler(deps: Pick<AppDeps, 'ai' | 'air'>): RequestHandler {
  return async (req, res, next) => {
    const { message, profile } = req.body as { message: string; profile: Profile };
    try {
      let ctx: AdviceContext;
      try {
        ctx = await buildContext(profile, deps.air);
      } catch {
        res.status(502).json({ error: "Could not get air quality. Enter today's AQI manually and try again." });
        return;
      }
      try {
        res.json({ reply: await deps.ai.chat(ctx, message), advisor: deps.ai.name });
      } catch (err) {
        console.warn(`[ai] ${deps.ai.name} chat failed, using rule-based advisor:`, reason(err));
        res.json({ reply: await FALLBACK.chat(ctx, message), advisor: FALLBACK.name });
      }
    } catch (err) {
      next(err);
    }
  };
}
