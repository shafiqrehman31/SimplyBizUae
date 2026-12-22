/**
 * Branded HTML email templates and RFC 5322 .eml generator for Simply Biz UAE.
 * Uses strict HTML escaping for all dynamic user fields and natural aspect-ratio
 * logo sizing (width="72" height="70") so Outlook/Gmail never distort the header mark.
 */

export interface LeadEmailData {
  fullName: string;
  email: string;
  countryCode?: string;
  phone?: string;
  trackingCode?: string;
  jurisdiction?: string;
  authority?: string;
  packageName?: string;
  businessActivity?: string;
  visaCount?: number;
  estimatedTotalAed?: number;
  message?: string;
  source?: string;
  sourceType?: string;
  gclid?: string;
  utm_campaign?: string;
}

export function escapeHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatAed(val?: number): string {
  const n = Math.max(0, Math.round(Number(val) || 0));
  return `AED ${n.toLocaleString('en-US')}`;
}

export function buildWelcomeProposalHtml(lead: LeadEmailData, appBaseUrl: string): string {
  const logoUrl = `${appBaseUrl.replace(/\/$/, '')}/api/email/simply-biz-logo.png`;
  const pdfUrl = `${appBaseUrl.replace(/\/$/, '')}/company-profile.pdf`;
  const safeName = escapeHtml(lead.fullName || 'Founder');
  const safeCode = escapeHtml(lead.trackingCode || 'Pending Reference');
  const safePkg = escapeHtml(lead.packageName || 'Custom UAE Business Setup');
  const safeJuris = escapeHtml(lead.jurisdiction || 'UAE Free Zone / Mainland');
  const safeActivity = escapeHtml(lead.businessActivity || 'General Business Activity');
  const visas = Math.max(0, Number(lead.visaCount) || 0);
  const totalAed = formatAed(lead.estimatedTotalAed || 5999);
  const approxUsd = Math.round((Number(lead.estimatedTotalAed || 5999) || 0) / 3.6725).toLocaleString('en-US');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>Your Simply Biz UAE Setup Proposal</title>
</head>
<body style="margin:0;padding:0;background-color:#F4F6FA;font-family:Poppins,Arial,Helvetica,sans-serif;color:#0F172A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F4F6FA;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">
          <!-- Branded Header (natural 240:232 ratio -> 72x70) -->
          <tr>
            <td style="background:#007D9E;padding:26px 32px;border-bottom:4px solid #F9602C;">
              <img src="${escapeHtml(logoUrl)}" alt="Simply Biz UAE" width="72" height="70" style="display:block;border:0;outline:none;text-decoration:none;width:72px;height:70px;max-width:100%;" />
              <p style="margin:10px 0 0 0;font-size:12px;color:#E6F4F8;letter-spacing:0.3px;">Dubai Company Formation &amp; Corporate Advisory · simplybizuae.com</p>
            </td>
          </tr>
          <!-- Main Body -->
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 12px 0;font-size:22px;line-height:1.3;color:#007D9E;font-weight:700;">Welcome, ${safeName}</h1>
              <p style="margin:0 0 20px 0;font-size:14px;line-height:1.65;color:#334155;">
                Thank you for contacting our Business Bay, Dubai advisory desk. We have locked your preliminary setup estimate and assigned your reference tracking code below.
              </p>

              <!-- Summary Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;margin-bottom:24px;">
                <tr>
                  <td style="padding:18px 20px;border-bottom:1px solid #E2E8F0;">
                    <span style="font-size:11px;color:#64748B;text-transform:uppercase;letter-spacing:0.8px;">Tracking Reference</span><br />
                    <strong style="font-size:18px;color:#007D9E;font-family:'Courier New',monospace;">${safeCode}</strong>
                  </td>
                  <td align="right" style="padding:18px 20px;border-bottom:1px solid #E2E8F0;">
                    <span style="font-size:11px;color:#64748B;text-transform:uppercase;letter-spacing:0.8px;">Estimated Total</span><br />
                    <strong style="font-size:18px;color:#F9602C;">${escapeHtml(totalAed)}</strong>
                    <span style="display:block;font-size:11px;color:#64748B;">approx. USD ${escapeHtml(approxUsd)}</span>
                  </td>
                </tr>
                <tr>
                  <td colspan="2" style="padding:16px 20px;font-size:13px;line-height:1.7;color:#334155;">
                    <strong>Package:</strong> ${safePkg}<br />
                    <strong>Jurisdiction:</strong> ${safeJuris}<br />
                    <strong>Activity:</strong> ${safeActivity}<br />
                    <strong>Investor / Employee Visas:</strong> ${visas}
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 22px 0;font-size:14px;line-height:1.65;color:#334155;">
                A senior formation advisor will reach out within <strong>15 business minutes</strong> (Mon–Sat, 09:00–19:00 GST) to verify your activity code and confirm exact authority fees.
              </p>

              <!-- Action CTAs -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:24px;">
                <tr>
                  <td style="padding-right:12px;">
                    <a href="https://wa.me/971527329994?text=${encodeURIComponent(`Hello Simply Biz, my reference code is ${lead.trackingCode || ''}. Please confirm my setup proposal.`)}" style="display:inline-block;background:#F9602C;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;padding:12px 22px;border-radius:8px;">Chat on WhatsApp</a>
                  </td>
                  <td>
                    <a href="${escapeHtml(pdfUrl)}" style="display:inline-block;background:#007D9E;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;padding:12px 22px;border-radius:8px;">Download Company Profile PDF</a>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:12px;color:#64748B;line-height:1.6;">
                Next steps: (1) Passport copy &amp; activity confirmation, (2) Trade name reservation, (3) 48-hour E-License issuance, (4) Emirates ID &amp; corporate bank onboarding.
              </p>
            </td>
          </tr>
          <!-- Dark Footer -->
          <tr>
            <td style="background:#0B0F17;padding:20px 32px;color:#94A3B8;font-size:12px;line-height:1.6;">
              <strong style="color:#FFFFFF;">Simply Biz UAE</strong> · Regal Tower, 14th Floor, 1501, Al Mustaqbal Street, Business Bay, Dubai<br />
              Direct Desk: <a href="tel:+971527329994" style="color:#FFFFFF;text-decoration:none;">+971 52 732 9994</a> ·
              Email: <a href="mailto:info@simply-biz.com" style="color:#FFFFFF;text-decoration:none;">info@simply-biz.com</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildAdminLeadAlertHtml(lead: LeadEmailData, appBaseUrl: string): string {
  const logoUrl = `${appBaseUrl.replace(/\/$/, '')}/api/email/simply-biz-logo.png`;
  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#F4F6FA;font-family:Poppins,Arial,sans-serif;color:#0F172A;">
  <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;margin:0 auto;background:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #E2E8F0;">
    <tr>
      <td style="background:#007D9E;padding:20px 26px;border-bottom:3px solid #F9602C;">
        <img src="${escapeHtml(logoUrl)}" alt="Simply Biz UAE" width="60" height="58" style="display:block;border:0;width:60px;height:58px;" />
        <p style="margin:8px 0 0 0;color:#FFFFFF;font-size:13px;font-weight:700;">New Lead Registered — ${escapeHtml(lead.source || 'Website')}</p>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 26px;font-size:13px;line-height:1.7;">
        <table width="100%" cellspacing="0" cellpadding="6" border="0" style="border-collapse:collapse;">
          <tr><td style="color:#64748B;width:160px;">Reference Code</td><td><strong>${escapeHtml(lead.trackingCode || 'N/A')}</strong></td></tr>
          <tr><td style="color:#64748B;">Full Name</td><td><strong>${escapeHtml(lead.fullName)}</strong></td></tr>
          <tr><td style="color:#64748B;">Email</td><td><a href="mailto:${escapeHtml(lead.email)}">${escapeHtml(lead.email)}</a></td></tr>
          <tr><td style="color:#64748B;">Phone / WhatsApp</td><td>${escapeHtml(`${lead.countryCode || ''} ${lead.phone || ''}`.trim() || 'N/A')}</td></tr>
          <tr><td style="color:#64748B;">Jurisdiction</td><td>${escapeHtml(lead.jurisdiction || 'N/A')}</td></tr>
          <tr><td style="color:#64748B;">Package / Activity</td><td>${escapeHtml(lead.packageName || 'N/A')} · ${escapeHtml(lead.businessActivity || 'N/A')}</td></tr>
          <tr><td style="color:#64748B;">Visa Count</td><td>${Math.max(0, Number(lead.visaCount) || 0)}</td></tr>
          <tr><td style="color:#64748B;">Estimated Value</td><td><strong style="color:#F9602C;">${escapeHtml(formatAed(lead.estimatedTotalAed))}</strong></td></tr>
          <tr><td style="color:#64748B;">Traffic Source</td><td>${escapeHtml(lead.sourceType || 'organic')} ${lead.gclid ? `(GCLID: ${escapeHtml(lead.gclid)})` : ''}</td></tr>
          ${lead.utm_campaign ? `<tr><td style="color:#64748B;">Campaign</td><td>${escapeHtml(lead.utm_campaign)}</td></tr>` : ''}
          ${lead.message ? `<tr><td style="color:#64748B;vertical-align:top;">Notes / Message</td><td>${escapeHtml(lead.message)}</td></tr>` : ''}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildProposalEml(lead: LeadEmailData, appBaseUrl: string): string {
  const html = buildWelcomeProposalHtml(lead, appBaseUrl);
  const subject = `Your Dubai Business Setup Proposal — Ref ${lead.trackingCode || 'SBZ'} | Simply Biz UAE`;
  const boundary = `sbz_boundary_${Date.now()}`;
  const cleanTo = (lead.email || '').replace(/[\r\n]/g, '');
  const cleanSubj = subject.replace(/[\r\n]/g, '');

  return [
    `From: Simply Biz UAE <info@simply-biz.com>`,
    `To: ${cleanTo}`,
    `Subject: ${cleanSubj}`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ``,
    `--${boundary}`,
    `Content-Type: text/plain; charset=UTF-8`,
    ``,
    `Welcome ${lead.fullName},`,
    `Your Dubai setup proposal reference is ${lead.trackingCode || 'SBZ'}.`,
    `Estimated Total: ${formatAed(lead.estimatedTotalAed)}`,
    `Package: ${lead.packageName || 'UAE Business Setup'}`,
    `WhatsApp Desk: https://wa.me/971527329994`,
    `Company Profile PDF: ${appBaseUrl.replace(/\/$/, '')}/company-profile.pdf`,
    ``,
    `--${boundary}`,
    `Content-Type: text/html; charset=UTF-8`,
    ``,
    html,
    ``,
    `--${boundary}--`,
    ``,
  ].join('\r\n');
}
