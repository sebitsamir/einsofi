// Two-tier rate limiting:
// - global budget protects the whole API surface from scanners and floods
// - contact budget will protect the future contact endpoint from inbox spam
//
// Production scaling note: this uses the default in-memory store, which is
// per-instance. When running multiple API instances, move to a shared Redis
// store in a later operations phase.
import rateLimit from 'express-rate-limit';
import type { RequestHandler } from 'express';
import { env } from '../config/env';

const jsonRejection = (message: string): RequestHandler => {
  return (req, res): void => {
    res.status(429).json({
      error: {
        code: 'RATE_LIMITED',
        message,
        requestId: req.requestId,
      },
    });
  };
};

export const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.RATE_LIMIT_MAX,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: jsonRejection('Too many requests. Please slow down and retry later.'),
});

// Exported now, mounted on the contact route in Phase 6.
export const contactRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.CONTACT_RATE_LIMIT_MAX,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: jsonRejection('Too many messages from this address. Please try again later.'),
});
