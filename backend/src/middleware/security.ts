/**
 * Perimeter policy: security headers, exact-origin CORS, and parameter-pollution
 * protection. These run before routes so hostile traffic is rejected cheaply.
 *
 * Rejections are thrown as AppError and formatted by the central error handler,
 * so there is exactly one error envelope in the whole API.
 */
import helmet from 'helmet';
import cors from 'cors';
import hpp from 'hpp';
import type { RequestHandler } from 'express';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

// This is a JSON API. It should never render, frame, or load anything.
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'none'"],
      frameAncestors: ["'none'"],
      baseUri: ["'none'"],
      formAction: ["'none'"],
    },
  },
  // Legacy header must agree with CSP frame-ancestors, or old browsers get a weaker rule.
  frameguard: { action: 'deny' },
  referrerPolicy: { policy: 'no-referrer' },
  hsts: { maxAge: 31_536_000, includeSubDomains: true, preload: true },
});

/**
 * Exact-origin allowlist. No wildcards, no substring matching.
 * credentials:false because this API uses no cookies, which removes the CSRF surface.
 * A denied origin passes an AppError to next(), producing a structured 403.
 */
export const corsPolicy: RequestHandler = cors({
  origin(origin, callback) {
    if (!origin || env.corsOrigins.includes(origin)) {
      return callback(null, true);
    }
    callback(new AppError(403, 'ORIGIN_DENIED', 'This origin is not allowed to call the API.'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  credentials: false,
  maxAge: 600,
  optionsSuccessStatus: 204,
});

// Reject duplicated query parameters (?a=1&a=2) used in pollution attacks.
export const parameterPollutionGuard = hpp();
