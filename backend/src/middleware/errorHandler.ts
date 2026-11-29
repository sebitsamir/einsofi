/**
 * Every failure leaves through here as one identical JSON envelope.
 * Internal detail is logged server-side and never sent to the client.
 *
 * This is also the translation layer for framework errors: body-parser,
 * CORS, and anything else that throws a raw Error becomes a typed AppError
 * with a safe message. Clients therefore never receive HTML or a stack trace.
 */
import type { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { AppError } from '../utils/AppError';
import { logger } from '../lib/logger';
import { env } from '../config/env';

/** Runs when no route matched. Registered after all routers. */
export const notFoundHandler = (_req: Request, _res: Response, next: NextFunction): void => {
  next(new AppError(404, 'NOT_FOUND', 'The requested resource does not exist.'));
};

/** Translate known framework errors into safe AppErrors. Unknown -> generic 500. */
const normalize = (err: unknown): AppError => {
  if (err instanceof AppError) return err;

  // body-parser tags its failures with a `type` string.
  const type = (err as { type?: string } | null)?.type;

  if (type === 'entity.too.large') {
    return new AppError(
      413,
      'PAYLOAD_TOO_LARGE',
      `Request body exceeds the ${env.BODY_LIMIT_BYTES} byte limit.`,
    );
  }
  if (type === 'entity.parse.failed') {
    return new AppError(400, 'MALFORMED_JSON', 'Request body is not valid JSON.');
  }
  if (type === 'charset.unsupported') {
    return new AppError(415, 'UNSUPPORTED_CHARSET', 'Request charset is not supported.');
  }
  if (type === 'encoding.unsupported') {
    return new AppError(415, 'UNSUPPORTED_ENCODING', 'Request content encoding is not supported.');
  }

  // A bug. The real message and stack stay in the log, never in the response.
  return new AppError(500, 'INTERNAL', 'Something went wrong on our side. Please try again.');
};

/**
 * FOUR parameters is mandatory. Express identifies error middleware by arity.
 * Remove _next and Express treats this as normal middleware — errors bypass it.
 * The underscore satisfies both noUnusedParameters and the ESLint rule.
 */
export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const appError = normalize(err);

  if (appError.statusCode >= 500) {
    // Server fault: log the original error object, including its stack.
    logger.error({ err, requestId: req.requestId, code: appError.code }, 'request failed');
  } else {
    // Client fault: expected, so warn without a stack.
    logger.warn({ requestId: req.requestId, code: appError.code }, appError.message);
  }

  // Response already committed (e.g. mid-stream). Nothing safe left to write.
  if (res.headersSent) return;

  res.status(appError.statusCode).json({
    error: {
      code: appError.code,
      message: appError.message,
      ...(appError.details ? { fields: appError.details } : {}),
      requestId: req.requestId,
    },
  });
};
