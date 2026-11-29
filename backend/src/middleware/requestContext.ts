// Mint a correlation ID per request, echo it to the client, attach access logging.
// Client-supplied IDs are never trusted - we always generate our own.
//
// When someone reports "my request failed at 14:32", this ID is how you find
// their exact request among thousands.
import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { pinoHttp } from 'pino-http';
import { logger } from '../lib/logger';

const attachRequestId = (req: Request, res: Response, next: NextFunction): void => {
  req.requestId = randomUUID();
  res.setHeader('X-Request-Id', req.requestId);
  next();
};

const accessLog = pinoHttp({
  logger,
  genReqId: (req: IncomingMessage) => (req as Request).requestId,

  // Orchestrators poll /health every few seconds. Logging it would drown real traffic.
  autoLogging: { ignore: (req: IncomingMessage) => req.url === '/api/v1/health' },

  // Level alone drives alerting: 5xx error, 4xx warn, everything else info.
  customLogLevel: (_req: IncomingMessage, res: ServerResponse, err?: Error) =>
    err || res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info',

  // Log method and URL only. Never headers, never bodies.
  serializers: {
    req: (req: IncomingMessage) => ({ method: req.method, url: req.url }),
    res: (res: ServerResponse) => ({ statusCode: res.statusCode }),
  },
}) as RequestHandler;

// Exported as an array so app.use() registers both, in the correct order, as one unit.
export const requestContext: RequestHandler[] = [attachRequestId, accessLog];
