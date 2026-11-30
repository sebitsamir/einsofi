/**
 * Process bootstrap — HOW the API runs.
 *
 * This file owns:
 *   - the port and network binding
 *   - startup failure handling (EADDRINUSE, etc.)
 *   - graceful shutdown on SIGTERM/SIGINT
 *   - timeout hardening to prevent slowloris and zombie connections
 *
 * Importing app.ts must never start a server — that is what makes testing possible.
 * Tests import the app factory and issue requests without touching the network.
 */
import type { Server } from 'node:http';
import { createApp } from './app';
import { env } from './config/env';
import { logger } from './lib/logger';
import { closeMailer } from './modules/contact/contact.service';

// Build the Express application without binding to a port yet.
const app = createApp();

// Bind to the configured port. The callback fires only after the bind succeeds.
const server: Server = app.listen(env.PORT, (): void => {
  // Logged only after the bind succeeds. Before this point it would be a claim, not a fact.
  logger.info({ port: env.PORT, env: env.NODE_ENV }, 'einsofi-api listening');
});

/**
 * Keep-alive above the typical 60s load-balancer idle timeout avoids 502 races.
 * headersTimeout = keepAlive + 1s per Node guidance.
 * requestTimeout bounds slowloris attacks.
 */
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;
server.requestTimeout = 120_000;

/**
 * Without an error listener a failed bind crashes with a raw stack trace.
 * EADDRINUSE is the most common startup failure in real deployments.
 * Exit code 1 tells the orchestrator this was a failure, not a clean stop.
 */
server.on('error', (error: NodeJS.ErrnoException): void => {
  if (error.code === 'EADDRINUSE') {
    logger.fatal({ port: env.PORT }, 'port already in use - stop that process or change PORT');
  } else {
    logger.fatal({ err: error }, 'server failed to start');
  }
  process.exit(1);
});

/**
 * Graceful shutdown: drain in-flight requests, close the SMTP pool, then exit.
 *
 * Orchestrators (Docker, Render, Fly) send SIGTERM when stopping a container.
 * Without this handler, the process dies immediately and severs active requests.
 * With it, we stop accepting new connections, wait for in-flight work to finish,
 * close the mailer pool cleanly, and exit 0.
 *
 * The 10-second force timer guarantees exit even if a socket hangs.
 * Orchestrators kill anyway after their own deadline; we exit deterministically first.
 */
let shuttingDown = false;

const shutdown = (signal: string): void => {
  // Guard against re-entry if SIGTERM and SIGINT arrive in quick succession.
  if (shuttingDown) return;
  shuttingDown = true;

  logger.info({ signal }, 'graceful shutdown initiated');

  // Hard deadline: orchestrators kill anyway; exit deterministically first.
  const force = setTimeout((): void => {
    logger.error('shutdown deadline exceeded - forcing exit');
    process.exit(1);
  }, 10_000);

  // .unref() means this timer alone won't keep the process alive.
  // If all other work finishes, we exit cleanly without waiting for the timer.
  force.unref();

  // server.close() stops accepting new connections but lets in-flight requests finish.
  server.close((err?: Error): void => {
    // Close the SMTP transport pool so sockets release cleanly.
    closeMailer();

    clearTimeout(force);

    if (err) {
      logger.error({ err }, 'error during server close');
      process.exit(1);
    }

    logger.info('shutdown complete');
    process.exit(0);
  });

  // Release idle keep-alive sockets immediately so the drain doesn't wait 65 seconds.
  server.closeIdleConnections?.();
};

// SIGTERM is sent by orchestrators (Docker, Render, systemd) on deploy/stop.
process.on('SIGTERM', (): void => {
  shutdown('SIGTERM');
});

// SIGINT is sent by Ctrl+C in development.
process.on('SIGINT', (): void => {
  shutdown('SIGINT');
});

/**
 * Unhandled promise rejections and uncaught exceptions are programmer errors.
 * Log them with full context, then shut down — the process is in an undefined state.
 * The orchestrator will restart the container, which is the correct recovery.
 */
process.on('unhandledRejection', (reason: unknown): void => {
  logger.fatal({ err: reason }, 'unhandled promise rejection');
  shutdown('unhandledRejection');
});

process.on('uncaughtException', (err: Error): void => {
  logger.fatal({ err }, 'uncaught exception');
  shutdown('uncaughtException');
});
