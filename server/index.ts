/** Process entry point: starts the server with slow-client limits and graceful shutdown. */

import 'dotenv/config';
import { createApp } from './app';
import { loadConfig } from './config';

const { port, deps } = loadConfig(process.env);

if (deps.ai.name === 'rules') console.warn('[ai] GEMINI_API_KEY not set. Using the built-in rule-based advisor.');

const server = createApp(deps).listen(port, () => {
  console.log(`Smog Shield API listening on http://localhost:${port} (advisor: ${deps.ai.name})`);
});

// Slow-client protection: a request must finish its headers and body quickly, and idle connections are closed.
server.headersTimeout = 15_000;
server.requestTimeout = 30_000;
server.keepAliveTimeout = 5_000;

// Let in-flight requests finish when the host stops the container, instead of cutting them off.
process.on('SIGTERM', () => {
  console.log('Shutting down');
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 10_000).unref();
});
