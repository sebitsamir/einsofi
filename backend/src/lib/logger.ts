// One JSON object per line in production so machines can query it.
// Pretty-printed in development so humans can read it.
//
// Redaction is targeted, never a broad wildcard: '*.message' would also censor
// err.message and destroy your ability to debug.
import pino from 'pino';
import { env } from '../config/env';

export const logger = pino({
  level: env.LOG_LEVEL,
  base: { service: 'einsofi-api', env: env.NODE_ENV },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      '*.password',
    ],
    censor: '[redacted]',
  },
  transport: env.isDev
    ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'HH:MM:ss' } }
    : undefined,
});
