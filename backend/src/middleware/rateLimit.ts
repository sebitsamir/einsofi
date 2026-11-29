/**
 * Two-tier rate limiting:
 *   global  -> protects the whole API surface from scanners and floods
 *   contact -> protects the future contact endpoint from inbox spam
 *
 * Rejections throw AppError so the 429 uses the same envelope as every other failure.
 *
 * Scaling note: the default store is in-memory and therefore per-instance. Two
 * instances behind a load balancer would each grant their own budget. Moving to
 * a shared Redis store is an operations-phase task.
 */
import rateLimit from 'express-rate-limit';
import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

const rejectWith = (message: string) => {
  return (_req: Request, _res: Response, next: NextFunction): void => {
    next(new AppError(429, 'RATE_LIMITED', message));
  };
};

export const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.RATE_LIMIT_MAX,
  // Draft-8 headers let well-behaved clients back off intelligently.
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: rejectWith('Too many requests. Please slow down and retry later.'),
});

// Exported now, mounted on the contact route in Phase 6.
export const contactRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.CONTACT_RATE_LIMIT_MAX,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: rejectWith('Too many messages from this address. Please try again later.'),
});
