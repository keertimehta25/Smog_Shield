/** Express application: security middleware, routes, fallback to the offline advisor and static hosting. */

import express from 'express';
import { fileURLToPath } from 'node:url';
import { ChatRequestSchema, ProfileSchema } from '../shared/schemas';
import type { AppDeps } from './deps';
import { handleError } from './middleware/errors';
import { hardening } from './middleware/hardening';
import { createRateLimiter } from './middleware/rateLimit';
import { requestId } from './middleware/requestId';
import { requireSameOrigin } from './middleware/sameOrigin';
import { noStore, requireJson } from './middleware/securityHeaders';
import { validateBody } from './middleware/validate';
import { chatHandler } from './routes/chat';
import { planHandler } from './routes/plan';
import { serveClient } from './staticHosting';

export type { AppDeps } from './deps';

/** Defaults to the number of requests allowed for the whole API when no AI-specific limit is given. */
const DEFAULT_AI_RATE_LIMIT = 20;

/** Builds the Express app. Dependencies are passed in, so tests can supply fakes. */
export function createApp(deps: AppDeps) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', deps.trustProxy ?? false);
  app.use(requestId, ...hardening(deps.corsOrigins));
  app.use('/api', noStore, requireJson, requireSameOrigin(deps.corsOrigins));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, advisor: deps.ai.name });
  });

  // Two limits: the whole API, and a stricter one for the two endpoints that call the AI.
  app.use('/api', createRateLimiter(deps.rateLimitMax));
  const aiLimit = createRateLimiter(deps.aiRateLimitMax ?? deps.rateLimitMax ?? DEFAULT_AI_RATE_LIMIT);
  app.post('/api/plan', aiLimit, validateBody(ProfileSchema), planHandler(deps));
  app.post('/api/chat', aiLimit, validateBody(ChatRequestSchema), chatHandler(deps));

  serveClient(app, deps.staticDir ?? fileURLToPath(new URL('../dist/client', import.meta.url)));
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });
  app.use(handleError);
  return app;
}
