/**
 * Schema-first validation. This is the boundary where untrusted input becomes
 * clean, typed data.
 *
 * The PARSED output replaces req.body — trimmed, normalized, defaults applied,
 * unknown keys stripped. Downstream layers can therefore only ever see data
 * that already satisfies the contract. They never re-validate.
 *
 * Failures become a 422 with a per-field message map the frontend renders inline.
 *
 * Express 5 note: req.query is a getter-only property. Never assign to it.
 * Query/param validation, when needed, stores parsed output on res.locals.
 */
import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../utils/AppError';

export const validateBody = (schema: ZodType): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const fields: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || 'body';
        fields[key] ??= issue.message; // first message per field wins
      }
      next(new AppError(422, 'VALIDATION_FAILED', 'Some fields need attention.', fields));
      return;
    }

    req.body = result.data;
    next();
  };
};
