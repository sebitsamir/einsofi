// Every environment variable is read and validated here, once, at boot.
// No other file in this codebase touches process.env.
//
// Fail fast: a bad value kills the process immediately with a readable message,
// instead of surfacing as undefined behaviour under live traffic.
import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

  // process.env values are ALWAYS strings. coerce converts, then validates range.
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),

  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),

  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(10).default(0),

  // Exact-origin allowlist. An origin is scheme://host[:port], with no path.
  CORS_ORIGINS: z
    .string()
    .min(1, 'CORS_ORIGINS is required')
    .refine(
      (value) => value.split(',').every((origin) => /^https?:\/\/[^/\s]+$/.test(origin.trim())),
      'CORS_ORIGINS must contain only scheme://host[:port] origins, no paths or trailing slashes',
    ),

  // Hard request-body cap. This is a memory-exhaustion defense.
  BODY_LIMIT_BYTES: z.coerce.number().int().positive().max(1_048_576).default(32_768),

  // Rate-limit window and budgets.
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  CONTACT_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // The logger depends on this file, so it does not exist yet. Use stderr directly.
  console.error('[einsofi-api] invalid configuration - refusing to boot:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.') || '(root)'}: ${issue.message}`);
  }
  process.exit(1);
}

const data = parsed.data;

// Frozen so no module can mutate configuration at runtime.
export const env = Object.freeze({
  ...data,
  isProd: data.NODE_ENV === 'production',
  isDev: data.NODE_ENV === 'development',
  corsOrigins: data.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
});
