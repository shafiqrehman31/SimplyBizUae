import nodemailer from 'nodemailer';
import { mergeAdminRecipients } from './customCrm.js';
import {
  buildAdminLeadAlertHtml,
  buildWelcomeProposalHtml,
  type LeadEmailData,
} from './emailTemplates.js';

export type EmailTransportMode = 'smtp' | 'resend' | 'webhook' | 'none';

function cleanEnv(value?: string): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function stripHeaderBreaks(value?: string): string {
  return (value || '').replace(/[\r\n]+/g, ' ').trim();
}

export function getEmailStatus() {
  const smtpHost = cleanEnv(process.env.SMTP_HOST);
  const smtpUser = cleanEnv(process.env.SMTP_USER);
  const smtpPass = cleanEnv(process.env.SMTP_PASS);
  const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass);
  const hasResend = Boolean(cleanEnv(process.env.RESEND_API_KEY));
  const hasWebhook = Boolean(cleanEnv(process.env.SIMPLY_BIZ_EMAIL_WEBHOOK_URL));
  const adminRecipients = mergeAdminRecipients(cleanEnv(process.env.ADMIN_LEAD_EMAIL));

  const activeTransport: EmailTransportMode = hasSmtp
    ? 'smtp'
    : hasResend
      ? 'resend'
      : hasWebhook
        ? 'webhook'
        : 'none';

  return {
    configured: activeTransport !== 'none',
    transport: activeTransport,
    welcomeEmailEnabled: cleanEnv(process.env.ENABLE_CUSTOMER_WELCOME_EMAIL) !== 'false',
    adminRecipientCount: adminRecipients.length,
    adminRecipients,
    transports: {
      smtp: hasSmtp,
      resend: hasResend,
      webhook: hasWebhook,
    },
  };
}

function formatSmtpError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || 'SMTP send failed');
  if (/535|5\.7\.139|SmtpClientAuthentication|Authentication unsuccessful/i.test(raw)) {
    return 'SMTP authentication rejected by mail provider. For Microsoft 365, enable Authenticated SMTP for the mailbox and use an App Password if MFA is turned on.';
  }
  if (/ETIMEDOUT|ECONNREFUSED|ENOTFOUND/i.test(raw)) {
    return `Could not connect to SMTP server (${raw}).`;
  }
  return raw;
}

interface MailPayload {
  to: string[];
  subject: string;
  html: string;
  from: string;
  replyTo?: string;
}

async function sendViaActiveTransport(mail: MailPayload): Promise<{ ok: boolean; transport: EmailTransportMode; error?: string }> {
  const status = getEmailStatus();
  let lastTransport: EmailTransportMode = 'none';
  let lastError = '';

  const safeFrom = stripHeaderBreaks(mail.from);
  const safeSubject = stripHeaderBreaks(mail.subject);
  const safeReplyTo = mail.replyTo ? stripHeaderBreaks(mail.replyTo) : undefined;
  const safeTo = mail.to.map((addr) => stripHeaderBreaks(addr)).filter(Boolean);

  if (status.transports.smtp) {
    lastTransport = 'smtp';
    try {
      const host = cleanEnv(process.env.SMTP_HOST);
      const port = Number(cleanEnv(process.env.SMTP_PORT) || 587);
      const secureFlag = cleanEnv(process.env.SMTP_SECURE).toLowerCase();
      const secure = secureFlag === 'true' || port === 465;
      const isOffice365 = /office365|outlook\.com/i.test(host);

      const transporter = nodemailer.createTransport({
        host,
        port: Number.isFinite(port) && port > 0 ? port : 587,
        secure,
        requireTLS: !secure,
        auth: {
          user: cleanEnv(process.env.SMTP_USER),
          pass: cleanEnv(process.env.SMTP_PASS),
        },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
        ...(isOffice365 && !secure ? { tls: { minVersion: 'TLSv1.2' } } : {}),
      });
      await transporter.sendMail({
        from: safeFrom,
        to: safeTo.join(', '),
        subject: safeSubject,
        html: mail.html,
        replyTo: safeReplyTo,
      });
      return { ok: true, transport: 'smtp' };
    } catch (err) {
      lastError = formatSmtpError(err);
      console.error('SMTP send failed:', lastError);
    }
  }

  if (status.transports.resend) {
    lastTransport = 'resend';
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cleanEnv(process.env.RESEND_API_KEY)}`,
        },
        body: JSON.stringify({
          from: cleanEnv(process.env.RESEND_FROM_EMAIL) || safeFrom,
          to: safeTo,
          subject: safeSubject,
          html: mail.html,
          reply_to: safeReplyTo,
        }),
      });
      if (resp.ok) {
        return { ok: true, transport: 'resend' };
      }
      const txt = await resp.text();
      lastError = `Resend API error (${resp.status}): ${txt.slice(0, 200)}`;
      console.error(lastError);
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Resend send error';
      console.error('Resend send error:', lastError);
    }
  }

  if (status.transports.webhook) {
    lastTransport = 'webhook';
    try {
      const webhookUrl = new URL(cleanEnv(process.env.SIMPLY_BIZ_EMAIL_WEBHOOK_URL));
      if (webhookUrl.protocol !== 'https:' && webhookUrl.protocol !== 'http:') {
        return { ok: false, transport: 'webhook', error: 'Invalid webhook protocol' };
      }
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const webhookSecret = cleanEnv(process.env.SIMPLY_BIZ_WEBHOOK_SECRET);
      if (webhookSecret) {
        headers['x-webhook-secret'] = webhookSecret;
      }
      const resp = await fetch(webhookUrl.toString(), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...mail,
          from: safeFrom,
          to: safeTo,
          subject: safeSubject,
          replyTo: safeReplyTo,
        }),
      });
      if (resp.ok) {
        return { ok: true, transport: 'webhook' };
      }
      lastError = `Email webhook returned HTTP ${resp.status}.`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Email webhook relay error';
      console.error('Email webhook relay error:', lastError);
    }
  }

  return {
    ok: false,
    transport: lastTransport,
    error:
      lastError ||
      'No email transport configured (set SMTP_HOST, SMTP_USER, SMTP_PASS in Settings → Secrets, or configure RESEND_API_KEY / SIMPLY_BIZ_EMAIL_WEBHOOK_URL).',
  };
}

export async function dispatchLeadEmails(
  lead: LeadEmailData,
  appBaseUrl: string,
  options: { sendWelcome?: boolean; isManualProposal?: boolean } = {}
) {
  const status = getEmailStatus();
  const smtpUser = cleanEnv(process.env.SMTP_USER);
  const from =
    cleanEnv(process.env.SMTP_FROM) ||
    cleanEnv(process.env.RESEND_FROM_EMAIL) ||
    (smtpUser ? `Simply Biz <${smtpUser}>` : 'Simply Biz <info@simply-biz.com>');
  const replyToAddress = smtpUser || 'info@simply-biz.com';

  const results: {
    welcome: { ok: boolean; skipped?: boolean; transport?: string; error?: string };
    adminAlert: { ok: boolean; recipients: string[]; transport?: string; error?: string };
  } = {
    welcome: { ok: false, skipped: true },
    adminAlert: { ok: false, recipients: status.adminRecipients },
  };

  const shouldSendWelcome =
    options.isManualProposal || (options.sendWelcome !== false && status.welcomeEmailEnabled);

  if (shouldSendWelcome && lead.email) {
    const welcomeRes = await sendViaActiveTransport({
      from,
      to: [lead.email],
      subject: `Your Dubai Business Setup Proposal — Ref ${lead.trackingCode || 'SBZ'} | Simply Biz UAE`,
      html: buildWelcomeProposalHtml(lead, appBaseUrl),
      replyTo: replyToAddress,
    });
    results.welcome = { ...welcomeRes, skipped: false };
  }

  if (!options.isManualProposal) {
    const adminRes = await sendViaActiveTransport({
      from,
      to: status.adminRecipients,
      subject: `New Lead Registered: ${lead.fullName} (${lead.trackingCode || lead.source || 'Web'})`,
      html: buildAdminLeadAlertHtml(lead, appBaseUrl),
      replyTo: lead.email || undefined,
    });
    results.adminAlert = { ...adminRes, recipients: status.adminRecipients };
  }

  return results;
}
