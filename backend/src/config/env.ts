/**
 * Configuration boundary. Fails fast on bad values.
 * In production, refuses to boot without a real mail delivery path.
 */
import 'dotenv/config';
import { z } from 'zod';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(10).default(0),
    CORS_ORIGINS: z
      .string()
      .min(1)
      .refine(
        (v) => v.split(',').every((o) => /^https?:\/\/[^/\s]+$/.test(o.trim())),
        'CORS_ORIGINS must contain only scheme://host[:port] origins',
      ),
    BODY_LIMIT_BYTES: z.coerce.number().int().positive().max(1_048_576).default(32_768),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900_000),
    RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
    CONTACT_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),

    // Mail configuration
    MAIL_TO: z.email('MAIL_TO must be a valid inbox address'),
    MAIL_FROM: z.string().min(3).default('Einsofi Studio <onboarding@resend.dev>'),
    RESEND_API_KEY: z.string().optional(),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().positive().default(587),
    SMTP_SECURE: z.enum(['true', 'false']).default('false'),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
  })
  .superRefine((cfg, ctx) => {
    // Production MUST have a real delivery path. Silent log-mode is dev-only.
    if (cfg.NODE_ENV === 'production') {
      const hasResend = Boolean(cfg.RESEND_API_KEY);
      const hasSmtp = Boolean(cfg.SMTP_HOST && cfg.SMTP_USER && cfg.SMTP_PASS);
      if (!hasResend && !hasSmtp) {
        ctx.addIssue({
          code: 'custom',
          path: ['RESEND_API_KEY'],
          message: 'Production requires RESEND_API_KEY or a complete SMTP_* configuration',
        });
      }
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('[einsofi-api] invalid configuration - refusing to boot:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.') || '(root)'}: ${issue.message}`);
  }
  process.exit(1);
}

const data = parsed.data;
const hasSmtp = Boolean(data.SMTP_HOST && data.SMTP_USER && data.SMTP_PASS);

export const env = Object.freeze({
  ...data,
  isProd: data.NODE_ENV === 'production',
  isDev: data.NODE_ENV === 'development',
  hasSmtp,
  // Effective delivery channel. 'log' is only reachable outside production.
  mailProvider: (data.RESEND_API_KEY ? 'resend' : hasSmtp ? 'smtp' : 'log') as
    'resend' | 'smtp' | 'log',
  corsOrigins: data.CORS_ORIGINS.split(',')
    .map((o) => o.trim())
    .filter(Boolean),
});
