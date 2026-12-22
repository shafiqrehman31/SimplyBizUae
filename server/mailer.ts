import nodemailer from 'nodemailer';
import { mergeAdminRecipients } from './customCrm';
import {
  buildAdminLeadAlertHtml,
  buildWelcomeProposalHtml,
  type LeadEmailData,
} from './emailTemplates';

export type EmailTransportMode = 'smtp' | 'resend' | 'webhook' | 'none';

export function getEmailStatus() {
  const hasSmtp = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  const hasResend = Boolean(process.env.RESEND_API_KEY);
  const hasWebhook = Boolean(process.env.SIMPLY_BIZ_EMAIL_WEBHOOK_URL);
  const adminRecipients = mergeAdminRecipients(process.env.ADMIN_LEAD_EMAIL);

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
    welcomeEmailEnabled: process.env.ENABLE_CUSTOMER_WELCOME_EMAIL !== 'false',
    adminRecipientCount: adminRecipients.length,
    adminRecipients,
    transports: {
      smtp: hasSmtp,
      resend: hasResend,
      webhook: hasWebhook,
    },
  };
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

  if (status.transports.smtp) {
    try {
      const port = Number(process.env.SMTP_PORT || 587);
      const secure = process.env.SMTP_SECURE === 'true' || port === 465;
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: mail.from,
        to: mail.to.join(', '),
        subject: mail.subject,
        html: mail.html,
        replyTo: mail.replyTo,
      });
      return { ok: true, transport: 'smtp' };
    } catch (err) {
      console.error('SMTP send failed:', err instanceof Error ? err.message : err);
    }
  }

  if (status.transports.resend) {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || mail.from,
          to: mail.to,
          subject: mail.subject,
          html: mail.html,
          reply_to: mail.replyTo,
        }),
      });
      if (resp.ok) {
        return { ok: true, transport: 'resend' };
      }
      const txt = await resp.text();
      console.error('Resend API failed:', resp.status, txt);
    } catch (err) {
      console.error('Resend send error:', err instanceof Error ? err.message : err);
    }
  }

  if (status.transports.webhook) {
    try {
      const webhookUrl = new URL(process.env.SIMPLY_BIZ_EMAIL_WEBHOOK_URL!);
      if (webhookUrl.protocol !== 'https:' && webhookUrl.protocol !== 'http:') {
        return { ok: false, transport: 'webhook', error: 'Invalid webhook protocol' };
      }
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (process.env.SIMPLY_BIZ_WEBHOOK_SECRET) {
        headers['x-webhook-secret'] = process.env.SIMPLY_BIZ_WEBHOOK_SECRET;
      }
      const resp = await fetch(webhookUrl.toString(), {
        method: 'POST',
        headers,
        body: JSON.stringify(mail),
      });
      if (resp.ok) {
        return { ok: true, transport: 'webhook' };
      }
    } catch (err) {
      console.error('Email webhook relay error:', err instanceof Error ? err.message : err);
    }
  }

  return {
    ok: false,
    transport: 'none',
    error: 'No email transport configured (set SMTP_*, RESEND_API_KEY, or SIMPLY_BIZ_EMAIL_WEBHOOK_URL).',
  };
}

export async function dispatchLeadEmails(
  lead: LeadEmailData,
  appBaseUrl: string,
  options: { sendWelcome?: boolean; isManualProposal?: boolean } = {}
) {
  const status = getEmailStatus();
  const from = process.env.SMTP_FROM || process.env.RESEND_FROM_EMAIL || 'Simply Biz UAE <info@simply-biz.com>';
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
      replyTo: 'info@simply-biz.com',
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
