/**
 * Wraps an async route handler so a rejected promise reaches Express's error
 * pipeline via next(), instead of becoming an unhandled rejection that can
 * kill the process.
 *
 * Express 5 forwards rejections natively, but this wrapper keeps the contract
 * explicit and portable. Every async route from Phase 6 onward uses it.
 */
import type { Request, Response, NextFunction, RequestHandler } from 'express';

type AsyncRouteHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

export const asyncHandler = (fn: AsyncRouteHandler): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };
};
