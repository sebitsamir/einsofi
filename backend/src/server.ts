// Hosting: HOW the API runs. Owns the port, the bind, and startup failure.
//
// Phase 3 replaces PORT with validated environment configuration and replaces
// console with the structured logger. Phase 8 adds graceful shutdown.
import type { Server } from 'node:http';
import { createApp } from './app';

const PORT = 4000;

const app = createApp();

const server: Server = app.listen(PORT, (): void => {
  // Logged only after the bind succeeds. Before this point it would be a claim, not a fact.
  console.log(`[einsofi-api] listening on http://localhost:${PORT}`);
});

// Without an error listener a failed bind crashes with a raw stack trace.
// EADDRINUSE is the most common startup failure in real deployments.
// Exit code 1 tells the orchestrator this was a failure, not a clean stop.
server.on('error', (error: NodeJS.ErrnoException): void => {
  if (error.code === 'EADDRINUSE') {
    console.error(`[einsofi-api] port ${PORT} is already in use. Stop it or change PORT.`);
  } else {
    console.error('[einsofi-api] failed to start:', error.message);
  }
  process.exit(1);
});
