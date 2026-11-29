// Composition: WHAT the API does. No port, no network, no process concerns.
// A factory, so tests can build isolated instances without binding a socket.
// Middleware order is a security decision, not a preference.
import express from 'express';
import type { Application } from 'express';
import { env } from './config/env';
import { requestContext } from './middleware/requestContext';
import { healthRouter } from './modules/health/health.routes';

export const createApp = (): Application => {
  const app = express();

  app.disable('x-powered-by');

  // Trust exactly N proxy hops. `true` would trust ANY X-Forwarded-For header
  // and let a caller forge their IP to defeat rate limiting.
  app.set('trust proxy', env.TRUST_PROXY_HOPS);

  // 1. Correlation ID first, so every later log line can reference it.
  app.use(requestContext);

  // Phase 4: security perimeter. Phase 5: validation.

  // Versioned mount: the contract can evolve at /v2 without breaking clients.
  app.use('/api/v1', healthRouter);

  // Phase 5: 404 handler, then the central error handler. Always last.

  return app;
};
