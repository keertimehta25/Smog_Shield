/** The security and transport middleware every request passes through before it reaches a route. */

import compression from 'compression';
import cors from 'cors';
import express, { type RequestHandler } from 'express';
import helmet from 'helmet';
import { permissionsPolicy } from './securityHeaders';

/** Strict Content-Security-Policy: the page may load only its own files and talk only to its own server. */
const CSP_DIRECTIVES = {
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
};

/** Security headers, compression, CORS limited to the allowed origins, and a 10 KB JSON body limit. */
export function hardening(corsOrigins: string[]): RequestHandler[] {
  return [
    helmet({
      contentSecurityPolicy: { directives: CSP_DIRECTIVES },
      referrerPolicy: { policy: 'no-referrer' },
      strictTransportSecurity: { maxAge: 63_072_000, includeSubDomains: true, preload: true },
    }),
    compression(),
    permissionsPolicy,
    cors({ origin: corsOrigins, methods: ['GET', 'POST'], maxAge: 600 }),
    express.json({ limit: '10kb' }),
  ];
}
