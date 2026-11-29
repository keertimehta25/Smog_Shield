/** Turns failures into safe JSON answers: nothing internal is ever sent to the browser. */

import type { NextFunction, Request, Response } from 'express';

/** The message of an Error, or the value itself when something else was thrown. */
export const reason = (err: unknown) => (err instanceof Error ? err.message : err);

/** Last-resort handler: malformed JSON is a 400, an oversized body a 413, anything else a logged 500. */
export function handleError(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  const status = (err as { status?: number } | null)?.status;
  if (err instanceof SyntaxError) {
    res.status(400).json({ error: 'Malformed JSON body' });
    return;
  }
  if (status === 413) {
    res.status(413).json({ error: 'Request body too large' });
    return;
  }
  console.error('[server] unhandled error:', reason(err));
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
}
