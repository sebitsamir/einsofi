// Health module — the first feature module. Every later module copies this
// folder shape: routes -> controller -> service -> schema. Health is simple
// enough to need only routes.
//
// /health is a LIVENESS probe: "is this process up?" It stays cheap and
// dependency-free, because orchestrators poll it every few seconds and will
// restart the container if it stalls.
import { Router } from 'express';
import type { Request, Response } from 'express';

export const healthRouter = Router();

// The underscore marks a parameter required by the signature but unused here.
// Both TypeScript and ESLint accept the ^_ convention.
healthRouter.get('/health', (_req: Request, res: Response): void => {
  res.status(200).json({
    status: 'ok',
    service: 'einsofi-api',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});
