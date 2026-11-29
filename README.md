# Einsofi

Einsofi company platform. Professional monorepo.

## Stack

- Backend: Node.js 22, Express 5, TypeScript, Zod, Pino
- Frontend: Next.js 16, React 19, Tailwind CSS 4, TypeScript
- Testing: Vitest, Supertest
- Quality: ESLint, Prettier, Husky, lint-staged
- Deployment: Docker-compatible API, Vercel frontend

## Current status

Phase 1 complete: monorepo foundation, Git version control, and quality gates.

Application code has not started.

- Backend runtime begins in Phase 2.
- Frontend foundation begins in Phase 9.

## Requirements

- Node.js 22+
- npm 10+
- Git 2.28+

## Setup

Git must be initialized before installing, because the `prepare` script installs
Git hooks and requires a `.git` directory.

```bash
git init -b main
npm install
npm run format
npm run verify
```
