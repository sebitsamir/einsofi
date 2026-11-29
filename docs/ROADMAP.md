# Roadmap

A phase is done only when its gate passes. Gates grow as the project grows.

| Phase | Deliverable                                                   |
| ----- | ------------------------------------------------------------- |
| 1     | Monorepo, Git, formatting, lint, hooks, docs                  |
| 2     | Backend runtime: tsconfig, app factory, server, health route  |
| 3     | Validated env, structured logs, request IDs                   |
| 4     | Security headers, CORS allowlist, body caps, rate limits      |
| 5     | AppError, async handler, 404 + error handler, validation      |
| 6     | Contact module: schema, service, controller, routes, honeypot |
| 7     | Resend delivery with SMTP failover and deadlines              |
| 8     | Contract tests, graceful shutdown, Docker                     |
| 9     | Next.js app, design tokens, theme, metadata                   |
| 10    | Navbar, footer, hero, motion primitives                       |
| 11    | Services, work + case modals, process, studio                 |
| 12    | Contact form integration, CI, deployment docs                 |

## Gates

- Phase 1: `npm run verify`
- Phase 2+: `npm run verify` and endpoint checks
- Phase 8+: `npm run verify && npm test`
- Phase 9+: `npm run verify && npm test && npm run build`
