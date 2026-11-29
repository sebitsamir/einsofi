// Composition: WHAT the API does. No port, no network, no process concerns.
// A factory, so tests can build isolated instances without binding a socket.
// Middleware order is a security decision, not a preference.
import express from 'express';
import compression from 'compression';
import type { Application } from 'express';
import { env } from './config/env';
import { requestContext } from './middleware/requestContext';
import {
  securityHeaders,
  corsPolicy,
  parseJsonBody,
  parameterPollutionGuard,
} from './middleware/security';
import { globalRateLimiter } from './middleware/rateLimit';
import { healthRouter } from './modules/health/health.routes';

export const createApp = (): Application => {
  const app = express();

  app.disable('x-powered-by');

  // Trust exactly N proxy hops. `true` would trust ANY X-Forwarded-For header
  // and let a caller forge their IP to defeat rate limiting.
  app.set('trust proxy', env.TRUST_PROXY_HOPS);

  // 1. Correlation ID first, so every later log line and rejection can reference it.
  app.use(requestContext);

  // 2. Headers and origin policy before anything parses or executes.
  app.use(securityHeaders);
  app.use(corsPolicy);

  // 3. Rate limit before body parsing, so abusive traffic is rejected cheaply.
  app.use('/api', globalRateLimiter);

  // 4. Efficiency, then a hard body cap, then pollution guard.
  app.use(compression());
  app.use(parseJsonBody);
  app.use(parameterPollutionGuard);

  // Versioned mount: the contract can evolve at /v2 without breaking clients.
  app.use('/api/v1', healthRouter);

  // Phase 5: 404 handler, then the central error handler. Always last.

  return app;
};
