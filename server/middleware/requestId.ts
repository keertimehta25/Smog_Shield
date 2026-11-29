/** Gives every request an identifier so a report from a visitor can be matched to a server log line. */

import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

/** Always generated here, never copied from the client, so it cannot be used to forge log entries. */
export function requestId(_req: Request, res: Response, next: NextFunction): void {
  const id = randomUUID();
  res.locals.requestId = id;
  res.setHeader('X-Request-Id', id);
  next();
}
