// Composition: WHAT the API does. No port, no network, no process concerns.
//
// Exported as a factory so tests can build isolated app instances without
// binding a socket. Importing this file must never start a server.
//
// Middleware order is a security decision. Later phases insert security,
// rate limiting, validation, and error handling at the marked positions.
import express from 'express';
import type { Application } from 'express';
import { healthRouter } from './modules/health/health.routes';

export const createApp = (): Application => {
  const app = express();

  // Remove the framework fingerprint from response headers.
  app.disable('x-powered-by');

  // Phase 3: request context. Phase 4: security perimeter. Phase 5: validation.

  // Versioned mount: the contract can evolve at /v2 without breaking clients.
  app.use('/api/v1', healthRouter);

  // Phase 5: 404 handler, then the central error handler. Always last.

  return app;
};
