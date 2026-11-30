/**
 * Contact inquiry contract — the security boundary between untrusted input and
 * the rest of the system. Every rule below exists to block a specific abuse:
 *
 *   - single-line regex rejects CR/LF in name/company (email header injection)
 *   - length caps defend against storage and provider abuse
 *   - message length cap keeps provider payloads under their limits
 *   - `website` is a honeypot: humans never see it, bots happily fill it
 *   - control characters are stripped from the message body
 *
 * The parsed output replaces req.body, so downstream code can only ever see
 * data that already satisfies this contract. No re-validation later.
 */
import { z } from 'zod';

// Rejects any CR, LF, NUL, or ASCII control character. A newline inside the
// "name" field would let an attacker inject SMTP/Resend email headers.
// eslint-disable-next-line no-control-regex -- Intentionally matching control chars for security
const SINGLE_LINE = /^[^\r\n\u0000-\u001F\u007F]+$/;

export const BUDGETS = ['under-5k', '5k-15k', '15k-50k', '50k-plus', 'not-sure'] as const;
export const SERVICES = ['web', 'mobile', 'ai', 'backend', 'other'] as const;

/** Keep newlines/tabs in the message; drop every other control character. */
// The regex lives on its own line so the disable directive sits directly above it.
// eslint-disable-next-line no-control-regex -- Intentionally stripping control chars for security
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const stripControlChars = (value: string): string => value.replace(CONTROL_CHARS, '');

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(80)
    .regex(SINGLE_LINE, 'Name must be a single line.'),

  email: z.string().trim().min(5).max(254).pipe(z.email('Enter a valid email address.')),

  // Company is optional. Empty string is accepted and normalized to undefined
  // so the service layer never has to distinguish '' from missing.
  company: z
    .union([
      z.string().trim().max(120).regex(SINGLE_LINE, 'Company must be a single line.'),
      z.literal(''),
    ])
    .optional()
    .transform((value) => (value ? value : undefined)),

  budget: z.enum(BUDGETS).default('not-sure'),
  service: z.enum(SERVICES).default('other'),

  message: z
    .string()
    .trim()
    .min(20, 'Tell us a bit more — at least 20 characters.')
    .max(5000, 'Message is too long (5000 characters max).')
    .transform(stripControlChars),

  /** Honeypot — must stay empty. Filled submissions are silently dropped. */
  website: z.string().max(200).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
