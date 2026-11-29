/** Refuses browser POSTs that come from another website, so a third-party page cannot spend this app's AI quota. */

import type { RequestHandler } from 'express';

/**
 * A browser always sends an `Origin` header on a POST. It must be this server's own address or one of the
 * allowed origins. Without one (curl, server-to-server) the request is allowed unless the browser itself
 * says it is cross-site through `Sec-Fetch-Site`.
 */
export function requireSameOrigin(allowedOrigins: string[]): RequestHandler {
  const fromThisHost = (origin: string, host: string | undefined) => {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  };
  return (req, res, next) => {
    if (req.method !== 'POST') return next();
    const origin = req.headers.origin;
    const allowed =
      origin === undefined
        ? req.headers['sec-fetch-site'] !== 'cross-site'
        : allowedOrigins.includes(origin) || fromThisHost(origin, req.get('host'));
    if (allowed) return next();
    console.warn('[security] refused a cross-origin POST to', req.path);
    res.status(403).json({ error: 'This request did not come from the Smog Shield page.' });
  };
}
