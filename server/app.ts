/** Express application: security headers, routes, fallback to the offline advisor and static hosting. */

import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { fileURLToPath } from 'node:url';
import { categorizeAqi } from '../shared/aqi';
import { ChatRequestSchema, ProfileSchema, type PlanResponse, type Profile } from '../shared/schemas';
import type { AdviceContext, AiService } from './ai/aiService';
import { RuleBasedService } from './ai/ruleBasedService';
import { buildContext } from './context';
import type { AirQualityProvider } from './data/airQuality';
import { handleError, reason } from './middleware/errors';
import { serveClient } from './staticHosting';
import { createRateLimiter } from './middleware/rateLimit';
import { noStore, permissionsPolicy, requireJson } from './middleware/securityHeaders';
import { validateBody } from './middleware/validate';

/** Everything the app needs from outside: advisor, air provider and hosting settings. */
export interface AppDeps {
  ai: AiService;
  air: AirQualityProvider;
  corsOrigins: string[];
  /** Requests per minute per IP. */
  rateLimitMax?: number;
  /** Folder with the built web client. Served when it exists. */
  staticDir?: string;
  /**
   * Number of reverse proxies in front of the app (Render, Cloud Run and similar use 1).
   * Needed so rate limiting sees each visitor's real IP instead of the proxy's. Default: none.
   */
  trustProxy?: number | false;
}

const FALLBACK = new RuleBasedService();

/** Builds the Express app. Dependencies are passed in, so tests can supply fakes. */
export function createApp(deps: AppDeps) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', deps.trustProxy ?? false);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'"],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          fontSrc: ["'self'"],
          mediaSrc: ["'none'"],
          workerSrc: ["'none'"],
        },
      },
      referrerPolicy: { policy: 'no-referrer' },
      strictTransportSecurity: { maxAge: 63_072_000, includeSubDomains: true, preload: true },
    }),
  );
  app.use(compression());
  app.use(permissionsPolicy);
  app.use(cors({ origin: deps.corsOrigins, methods: ['GET', 'POST'], maxAge: 600 }));
  app.use(express.json({ limit: '10kb' }));

  app.use('/api', noStore);
  app.use('/api', requireJson);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, advisor: deps.ai.name });
  });

  app.use('/api', createRateLimiter(deps.rateLimitMax));

  app.post('/api/plan', validateBody(ProfileSchema), async (req, res, next) => {
    try {
      const profile = req.body as Profile;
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

      let source = deps.ai;
      let plan;
      try {
        plan = await source.generatePlan(ctx);
      } catch (err) {
        console.warn(`[ai] ${source.name} failed, using rule-based advisor:`, reason(err));
        source = FALLBACK;
        plan = await source.generatePlan(ctx);
      }

      const response: PlanResponse = {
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
      res.json(response);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/chat', validateBody(ChatRequestSchema), async (req, res, next) => {
    try {
      const { message, profile } = req.body as { message: string; profile: Profile };
      let ctx: AdviceContext;
      try {
        ctx = await buildContext(profile, deps.air);
      } catch {
        res.status(502).json({ error: "Could not get air quality. Enter today's AQI manually and try again." });
        return;
      }
      let reply: string;
      let advisor = deps.ai.name;
      try {
        reply = await deps.ai.chat(ctx, message);
      } catch (err) {
        console.warn(`[ai] ${deps.ai.name} chat failed, using rule-based advisor:`, reason(err));
        reply = await FALLBACK.chat(ctx, message);
        advisor = FALLBACK.name;
      }
      res.json({ reply, advisor });
    } catch (err) {
      next(err);
    }
  });

  serveClient(app, deps.staticDir ?? fileURLToPath(new URL('../dist/client', import.meta.url)));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  app.use(handleError);

  return app;
}
