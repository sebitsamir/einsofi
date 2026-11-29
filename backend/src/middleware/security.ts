// Perimeter controls: security headers, exact-origin CORS, JSON body parsing
// with a hard size cap, and HTTP parameter-pollution protection.
//
// These run before routes. Hostile traffic should be rejected before it can
// reach business logic.
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import hpp from 'hpp';
import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { env } from '../config/env';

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

// CORS package handles allowed origins and preflight headers.
// Disallowed origins are rejected by the middleware below with structured JSON.
const corsDelegate = cors({
  origin(origin, callback) {
    if (!origin || env.corsOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  credentials: false,
  maxAge: 600,
  optionsSuccessStatus: 204,
});

const rejectDisallowedOrigin = (req: Request, res: Response, next: NextFunction): void => {
  const origin = req.headers.origin;

  if (origin && !env.corsOrigins.includes(origin)) {
    res.status(403).json({
      error: {
        code: 'ORIGIN_DENIED',
        message: 'This origin is not allowed to call the API.',
        requestId: req.requestId,
      },
    });
    return;
  }

  next();
};

export const corsPolicy: RequestHandler[] = [corsDelegate, rejectDisallowedOrigin];

// Body parser with a hard cap. Errors are converted to JSON here so clients
// never receive an HTML stack trace from the parser.
const jsonParser = express.json({ limit: env.BODY_LIMIT_BYTES });

export const parseJsonBody: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  jsonParser(req, res, (err?: unknown) => {
    if (!err) {
      next();
      return;
    }

    const type = (err as { type?: string } | null)?.type;

    if (type === 'entity.too.large') {
      res.status(413).json({
        error: {
          code: 'PAYLOAD_TOO_LARGE',
          message: `Request body exceeds the ${env.BODY_LIMIT_BYTES} byte limit.`,
          requestId: req.requestId,
        },
      });
      return;
    }

    if (type === 'entity.parse.failed') {
      res.status(400).json({
        error: {
          code: 'MALFORMED_JSON',
          message: 'Request body is not valid JSON.',
          requestId: req.requestId,
        },
      });
      return;
    }

    next(err);
  });
};

// Reject duplicated query parameters used in pollution attacks.
export const parameterPollutionGuard = hpp();
