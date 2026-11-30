/**
 * Composition: WHAT the API does. No port, no network, no process concerns.
 * A factory, so tests can build isolated instances without binding a socket.
 *
 * Middleware order is a security decision. The numbered comments below are the
 * contract; do not reorder them without understanding the consequence.
 */
import express from 'express';
import compression from 'compression';
import type { Application } from 'express';
import { env } from './config/env';
import { requestContext } from './middleware/requestContext';
import { securityHeaders, corsPolicy, parameterPollutionGuard } from './middleware/security';
import { globalRateLimiter } from './middleware/rateLimit';
import { notFoundHandler, errorHandler } from './middleware/errorHandler';
import { healthRouter } from './modules/health/health.routes';
import { contactRouter } from './modules/contact/contact.routes';

export const createApp = (): Application => {
  const app = express();

  app.disable('x-powered-by');

  // Trust exactly N proxy hops. `true` would trust ANY X-Forwarded-For header
  // and let a caller forge their IP to defeat rate limiting.
  app.set('trust proxy', env.TRUST_PROXY_HOPS);

  // 1. Correlation ID first, so every later log line and error can reference it.
  app.use(requestContext);

  // 2. Headers and origin policy before anything parses or executes.
  //    Preflights short-circuit here.
  app.use(securityHeaders);
  app.use(corsPolicy);

  // 3. Rate limit BEFORE body parsing, so abusive traffic is rejected cheaply.
  app.use('/api', globalRateLimiter);

  // 4. Efficiency, then a hard body cap, then pollution guard.
  //    Parser failures are translated by the central error handler.
  app.use(compression());
  app.use(express.json({ limit: env.BODY_LIMIT_BYTES }));
  app.use(parameterPollutionGuard);

  // 5. Versioned routes. The contract can evolve at /v2 without breaking clients.
  app.use('/api/v1', healthRouter);
  app.use('/api/v1/contact', contactRouter);

  // 6. Terminal handlers. These MUST stay last: Express walks the chain in order.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
