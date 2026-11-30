/**
 * Delivery layer. Resend is primary; SMTP is automatic failover.
 * Every network call is deadline-bounded so a hung provider can never
 * pin a request open. PII (message bodies, addresses) is NEVER logged.
 */
import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { env } from '../../config/env';
import { logger } from '../../lib/logger';
import { AppError } from '../../utils/AppError';
import type { ContactInput } from './contact.schema';

const resendClient = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

/** Lazily-built singleton SMTP pool. */
let smtpTransport: nodemailer.Transporter | null = null;
const getSmtp = (): nodemailer.Transporter | null => {
  if (!env.hasSmtp) return null;
  if (!smtpTransport) {
    smtpTransport = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE === 'true',
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      pool: true,
      connectionTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }
  return smtpTransport;
};

/** Promise.race with a cleared timer — no dangling handles. */
const withTimeout = async <T>(p: Promise<T>, ms: number, label: string): Promise<T> => {
  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      p,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new AppError(504, 'MAIL_TIMEOUT', `${label} timed out`)),
          ms,
        );
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
};

/** Escape user content before it enters the HTML email template. */
const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const renderEmail = (input: ContactInput) => {
  const subject = `[Einsofi] New inquiry — ${input.name}`;
  const text = `New inquiry\n\nName: ${input.name}\nEmail: ${input.email}\nCompany: ${input.company ?? '—'}\nService: ${input.service}\nBudget: ${input.budget}\n\nMessage:\n${input.message}\n`;
  const html = `
  <div style="font-family:sans-serif;background:#f4f6fb;padding:24px">
    <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #dfe4ef">
      <div style="background:#2563eb;padding:16px 24px;color:#fff;font-weight:700">Einsofi — new project inquiry</div>
      <table style="width:100%;border-collapse:collapse">
        <tr><td style="padding:8px 24px;color:#5a6478;font-size:12px;text-transform:uppercase">Name</td><td style="padding:8px 24px;font-weight:600">${esc(input.name)}</td></tr>
        <tr><td style="padding:8px 24px;color:#5a6478;font-size:12px;text-transform:uppercase">Email</td><td style="padding:8px 24px;font-weight:600">${esc(input.email)}</td></tr>
        <tr><td style="padding:8px 24px;color:#5a6478;font-size:12px;text-transform:uppercase">Service</td><td style="padding:8px 24px;font-weight:600">${esc(input.service)}</td></tr>
        <tr><td style="padding:8px 24px;color:#5a6478;font-size:12px;text-transform:uppercase">Budget</td><td style="padding:8px 24px;font-weight:600">${esc(input.budget)}</td></tr>
      </table>
      <div style="margin:8px 24px 24px;padding:16px;background:#eef1f8;border-radius:8px;white-space:pre-wrap">${esc(input.message)}</div>
    </div>
  </div>`;
  return { subject, text, html };
};

export interface DeliveryReceipt {
  id: string;
  provider: 'resend' | 'smtp' | 'log';
}

export const deliverContactInquiry = async (input: ContactInput): Promise<DeliveryReceipt> => {
  const { subject, text, html } = renderEmail(input);
  const payload = {
    from: env.MAIL_FROM,
    to: env.MAIL_TO,
    replyTo: input.email,
    subject,
    text,
    html,
  };

  // Primary: Resend
  if (resendClient) {
    try {
      const { data, error } = await withTimeout(
        resendClient.emails.send(payload),
        12_000,
        'Resend',
      );
      if (error) throw new Error(error.message);
      if (data?.id) return { id: data.id, provider: 'resend' };
      throw new Error('Resend returned no message id');
    } catch (err) {
      logger.warn({ err: (err as Error).message }, 'Resend delivery failed');
      if (!env.hasSmtp) {
        throw new AppError(
          502,
          'MAIL_DELIVERY_FAILED',
          'We could not send your message right now.',
        );
      }
      // fall through to SMTP
    }
  }

  // Failover: SMTP
  const smtp = getSmtp();
  if (smtp) {
    try {
      const info = await withTimeout(smtp.sendMail(payload), 15_000, 'SMTP');
      return { id: info.messageId, provider: 'smtp' };
    } catch (err) {
      logger.error({ err: (err as Error).message }, 'SMTP delivery failed');
      throw new AppError(502, 'MAIL_DELIVERY_FAILED', 'We could not send your message right now.');
    }
  }

  // Dev/Test affordance: capture in logs.
  logger.info(
    { subject, service: input.service, budget: input.budget },
    'MAIL(log-mode): inquiry captured',
  );
  return { id: `log-${Date.now()}`, provider: 'log' };
};

export const closeMailer = (): void => {
  smtpTransport?.close();
  smtpTransport = null;
};
