/** Serves the built web client with long-lived caching for hashed files and a single-page-app fallback. */

import express, { type Express } from 'express';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

/** Does nothing when the folder does not exist (for example while only the API runs in development). */
export function serveClient(app: Express, staticDir: string): void {
  if (!existsSync(staticDir)) return;
  // Hashed build files never change, so browsers may keep them for a year; the page itself is always re-checked.
  app.use('/assets', express.static(join(staticDir, 'assets'), { maxAge: '1y', immutable: true, index: false }));
  app.use(express.static(staticDir, { dotfiles: 'allow', setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache') }));
  app.get(/^(?!\/api).*/, (_req, res) => res.setHeader('Cache-Control', 'no-cache').sendFile('index.html', { root: staticDir }));
}
