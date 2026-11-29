// Hosting: HOW the API runs. Owns the port, the bind, and startup failure.
// Phase 8 adds graceful shutdown and timeout hardening.
import type { Server } from 'node:http';
import { createApp } from './app';
import { env } from './config/env';
import { logger } from './lib/logger';

const app = createApp();

const server: Server = app.listen(env.PORT, (): void => {
  // Logged only after the bind succeeds. Before this point it would be a claim, not a fact.
  logger.info({ port: env.PORT, env: env.NODE_ENV }, 'einsofi-api listening');
});

// Without an error listener a failed bind crashes with a raw stack trace.
server.on('error', (error: NodeJS.ErrnoException): void => {
  if (error.code === 'EADDRINUSE') {
    logger.fatal({ port: env.PORT }, 'port already in use - stop that process or change PORT');
  } else {
    logger.fatal({ err: error }, 'server failed to start');
  }
  process.exit(1);
});
