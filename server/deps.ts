/** What the Express app needs from outside: the advisor, the air provider and hosting settings. */

import type { AiService } from './ai/aiService';
import type { AirQualityProvider } from './data/airQuality';

/** Everything the app needs from outside: advisor, air provider and hosting settings. */
export interface AppDeps {
  ai: AiService;
  air: AirQualityProvider;
  corsOrigins: string[];
  /** Requests per minute per IP, across the whole API. */
  rateLimitMax?: number;
  /** Requests per minute per IP to the two AI endpoints. Defaults to `rateLimitMax`, or 20. */
  aiRateLimitMax?: number;
  /** Folder with the built web client. Served when it exists. */
  staticDir?: string;
  /**
   * Number of reverse proxies in front of the app (Render, Cloud Run and similar use 1).
   * Needed so rate limiting sees each visitor's real IP instead of the proxy's. Default: none.
   */
  trustProxy?: number | false;
}
