/**
 * Branded HTML email templates and RFC 5322 .eml generator for Simply Biz (simply-biz.com).
 * Brand palette: Navy #00106b + Orange #f85508.
 * Uses strict HTML escaping for all dynamic user fields and natural aspect-ratio
 * logo sizing (width="136" height="78", matching 360x207 PNG).
 */

import fs from 'fs';
import path from 'path';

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

export interface EmailRenderOptions {
  logoSrc?: string;
}

export const SIMPLY_BIZ_EMAIL_BRAND = {
  name: 'Simply Biz',
  domain: 'simply-biz.com',
  websiteUrl: 'https://www.simply-biz.com',
  websiteDisplay: 'www.simply-biz.com',
  email: 'info@simply-biz.com',
  phoneDisplay: '+971 52 732 9994',
  whatsappDigits: '971527329994',
  address: 'Regal Tower, 14th Floor, 1501, Al Mustaqbal Street, Business Bay, Dubai',
  navy: '#00106b',
  orange: '#f85508',
  logoPngFile: 'simply-biz-com-logo-color.png',
  sourceLogoPngRelPath: path.join('assets', 'aistudio', 'Simply-Biz-Logo-png_ca8d7e32.png'),
  companyProfilePdfRelPath: path.join('assets', 'aistudio', 'Simply-Biz_Company_Profile_5083de67.pdf'),
  companyProfileAttachmentName: 'Simply-Biz-Company-Profile.pdf',
} as const;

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

function formatPhone(lead: LeadEmailData): string {
  const code = (lead.countryCode || '').trim();
  const num = (lead.phone || '').trim();
  if (!num) return '';
  return num.startsWith('+') ? num : `${code} ${num}`.trim();
}

export function buildWelcomeProposalHtml(
  lead: LeadEmailData,
  appBaseUrl: string,
  options: EmailRenderOptions = {}
): string {
  const logoSrc =
    options.logoSrc || `${appBaseUrl.replace(/\/$/, '')}/api/email/simply-biz-official-logo.png`;
  const safeName = escapeHtml(lead.fullName || 'Valued Client');
  const safeCode = escapeHtml(lead.trackingCode || 'SBZ-PENDING');
  const safeEmail = escapeHtml(lead.email || '');
  const rawPhone = formatPhone(lead);
  const safePhone = escapeHtml(rawPhone);
  const safeJuris = escapeHtml(lead.jurisdiction || 'Free Zone');
  const safePkg = escapeHtml(lead.packageName || 'Custom UAE Business Setup');
  const safeActivity = escapeHtml(lead.businessActivity || 'General Business Activity');
  const safeMessage = escapeHtml(lead.message || '');
  const visas = Math.max(0, Number(lead.visaCount) || 0);
  const estAmount = Number(lead.estimatedTotalAed) > 0 ? Number(lead.estimatedTotalAed) : 0;
  const totalAed = estAmount > 0 ? formatAed(estAmount) : '';
  const approxUsd = estAmount > 0 ? Math.round(estAmount / 3.6725).toLocaleString('en-US') : '';
  const waText = encodeURIComponent(
    `Hello Simply Biz, my reference ID is ${lead.trackingCode || ''}. Please assist with my UAE business setup.`
  );
  const telDigits = rawPhone.replace(/[^\d+]/g, '');

  const row = (label: string, valueHtml: string, borderBottom = true) => `
    <tr>
      <td style="padding:10px 0;${borderBottom ? 'border-bottom:1px solid #EEF2F7;' : ''}font-size:13px;color:#64748B;width:165px;vertical-align:top;">${label}</td>
      <td style="padding:10px 0;${borderBottom ? 'border-bottom:1px solid #EEF2F7;' : ''}font-size:13px;color:#0F172A;vertical-align:top;">${valueHtml}</td>
    </tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>Inquiry Confirmed — Simply Biz</title>
</head>
<body style="margin:0;padding:0;background-color:#F3F5F9;font-family:Poppins,Arial,Helvetica,sans-serif;color:#0F172A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F3F5F9;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background:#FFFFFF;border-radius:14px;overflow:hidden;border:1px solid #E2E8F0;">
          <!-- Top Accent Bar -->
          <tr>
            <td style="background:${SIMPLY_BIZ_EMAIL_BRAND.navy};padding:0;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td width="65%" style="height:5px;background:${SIMPLY_BIZ_EMAIL_BRAND.navy};font-size:0;line-height:0;">&nbsp;</td>
                  <td width="35%" style="height:5px;background:${SIMPLY_BIZ_EMAIL_BRAND.orange};font-size:0;line-height:0;">&nbsp;</td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Branded Header -->
          <tr>
            <td style="background:${SIMPLY_BIZ_EMAIL_BRAND.navy};padding:22px 30px 24px 30px;border-bottom:4px solid ${SIMPLY_BIZ_EMAIL_BRAND.orange};">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="background:#FFFFFF;border-radius:10px;">
                      <tr>
                        <td style="padding:10px 16px;">
                          <a href="${SIMPLY_BIZ_EMAIL_BRAND.websiteUrl}" style="text-decoration:none;">
                            <img src="${escapeHtml(logoSrc)}" alt="Simply Biz" width="126" height="72" style="display:block;border:0;outline:none;text-decoration:none;width:126px;height:72px;color:${SIMPLY_BIZ_EMAIL_BRAND.navy};font-size:18px;font-weight:800;" />
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle" style="padding-left:16px;">
                    <span style="display:inline-block;background:${SIMPLY_BIZ_EMAIL_BRAND.orange};color:#FFFFFF;font-size:11px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;padding:8px 14px;border-radius:6px;white-space:nowrap;">INQUIRY CONFIRMED</span>
                    <p style="margin:10px 0 0 0;font-size:12px;color:#E2E8F0;font-weight:600;white-space:nowrap;">UAE Business Setup &amp; Corporate Services</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:32px 30px 28px 30px;">
              <h1 style="margin:0 0 14px 0;font-size:21px;line-height:1.3;color:${SIMPLY_BIZ_EMAIL_BRAND.navy};font-weight:800;">Dear ${safeName},</h1>
              <p style="margin:0 0 22px 0;font-size:14px;line-height:1.7;color:#334155;">
                Thank you for choosing <strong style="color:${SIMPLY_BIZ_EMAIL_BRAND.navy};">Simply Biz</strong>. We help entrepreneurs, investors, and businesses set up in Dubai and across the UAE guiding you from choosing a business structure through to your licence, visa, and corporate bank account application. Our official <strong style="color:${SIMPLY_BIZ_EMAIL_BRAND.navy};">Simply Biz Company Profile</strong> is attached to this email.
              </p>

              <!-- 3-Column Summary Strip -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;margin-bottom:22px;">
                <tr>
                  <td width="34%" style="padding:15px 16px;border-right:1px solid #E2E8F0;vertical-align:top;">
                    <span style="display:block;font-size:10px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px;">REFERENCE ID</span>
                    <strong style="font-size:14px;color:${SIMPLY_BIZ_EMAIL_BRAND.orange};font-family:'Courier New',monospace;word-break:break-word;">${safeCode}</strong>
                  </td>
                  <td width="31%" style="padding:15px 16px;border-right:1px solid #E2E8F0;vertical-align:top;">
                    <span style="display:block;font-size:10px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px;">JURISDICTION</span>
                    <strong style="font-size:14px;color:${SIMPLY_BIZ_EMAIL_BRAND.navy};">${safeJuris}</strong>
                  </td>
                  <td width="35%" style="padding:15px 16px;vertical-align:top;">
                    <span style="display:block;font-size:10px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px;">ADVISORY DESK</span>
                    <strong style="font-size:14px;color:${SIMPLY_BIZ_EMAIL_BRAND.navy};">One Point of Contact</strong>
                  </td>
                </tr>
              </table>

              <!-- Submitted Request Details Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #E2E8F0;border-left:4px solid ${SIMPLY_BIZ_EMAIL_BRAND.orange};border-radius:10px;margin-bottom:24px;">
                <tr>
                  <td style="padding:20px 22px;">
                    <p style="margin:0 0 12px 0;font-size:12px;font-weight:800;color:${SIMPLY_BIZ_EMAIL_BRAND.navy};letter-spacing:0.8px;text-transform:uppercase;">YOUR SUBMITTED REQUEST</p>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
                      ${row('Reference ID', `<strong style="color:${SIMPLY_BIZ_EMAIL_BRAND.orange};font-family:'Courier New',monospace;">${safeCode}</strong>`)}
                      ${row('Full Name', `<strong>${safeName}</strong>`)}
                      ${safeEmail ? row('Email', `<a href="mailto:${safeEmail}" style="color:${SIMPLY_BIZ_EMAIL_BRAND.navy};text-decoration:underline;">${safeEmail}</a>`) : ''}
                      ${safePhone ? row('WhatsApp', `<a href="tel:${escapeHtml(telDigits)}" style="color:${SIMPLY_BIZ_EMAIL_BRAND.navy};text-decoration:underline;">${safePhone}</a>`) : ''}
                      ${row('Jurisdiction', safeJuris)}
                      ${row('Service / Package', `<strong style="color:${SIMPLY_BIZ_EMAIL_BRAND.navy};">${safePkg}</strong>`)}
                      ${row('Business Activity', safeActivity, visas > 0 || Boolean(totalAed) || Boolean(safeMessage))}
                      ${visas > 0 ? row('Visas Required', `${visas} ${visas === 1 ? 'Visa' : 'Visas'}`, Boolean(totalAed) || Boolean(safeMessage)) : ''}
                      ${totalAed ? row('Estimated Total', `<strong style="color:${SIMPLY_BIZ_EMAIL_BRAND.orange};">${escapeHtml(totalAed)}</strong> <span style="font-size:11px;color:#64748B;">(approx. USD ${escapeHtml(approxUsd)})</span>`, Boolean(safeMessage)) : ''}
                      ${safeMessage ? row('Notes / Message', safeMessage, false) : ''}
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Action CTAs -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:22px;">
                <tr>
                  <td style="padding-right:10px;padding-bottom:8px;">
                    <a href="https://wa.me/${SIMPLY_BIZ_EMAIL_BRAND.whatsappDigits}?text=${waText}" style="display:inline-block;background:${SIMPLY_BIZ_EMAIL_BRAND.orange};color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:700;padding:12px 22px;border-radius:8px;">Chat on WhatsApp</a>
                  </td>
                  <td style="padding-bottom:8px;">
                    <a href="${SIMPLY_BIZ_EMAIL_BRAND.websiteUrl}" style="display:inline-block;background:${SIMPLY_BIZ_EMAIL_BRAND.navy};color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:700;padding:12px 22px;border-radius:8px;">Visit simply-biz.com</a>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:12px;color:#64748B;line-height:1.65;">
                <strong style="color:${SIMPLY_BIZ_EMAIL_BRAND.navy};">What happens next:</strong> (1) Activity &amp; trade name check, (2) KYC &amp; passport verification, (3) 48-hour E-License issuance, (4) Emirates ID &amp; corporate bank onboarding.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:${SIMPLY_BIZ_EMAIL_BRAND.navy};padding:22px 30px;border-top:3px solid ${SIMPLY_BIZ_EMAIL_BRAND.orange};color:#E2E8F0;font-size:12px;line-height:1.7;">
              <strong style="color:#FFFFFF;font-size:13px;">${SIMPLY_BIZ_EMAIL_BRAND.name}</strong><br />
              ${SIMPLY_BIZ_EMAIL_BRAND.address}<br />
              Web: <a href="${SIMPLY_BIZ_EMAIL_BRAND.websiteUrl}" style="color:#FFFFFF;text-decoration:none;font-weight:600;">${SIMPLY_BIZ_EMAIL_BRAND.websiteDisplay}</a> &nbsp;|&nbsp;
              Email: <a href="mailto:${SIMPLY_BIZ_EMAIL_BRAND.email}" style="color:#FFFFFF;text-decoration:none;">${SIMPLY_BIZ_EMAIL_BRAND.email}</a> &nbsp;|&nbsp;
              Phone: <a href="tel:+${SIMPLY_BIZ_EMAIL_BRAND.whatsappDigits}" style="color:#FFFFFF;text-decoration:none;">${SIMPLY_BIZ_EMAIL_BRAND.phoneDisplay}</a><br />
              <span style="font-size:11px;color:#CBD5E1;">&copy; ${new Date().getFullYear()} ${SIMPLY_BIZ_EMAIL_BRAND.name} (${SIMPLY_BIZ_EMAIL_BRAND.domain}). All rights reserved.</span>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildAdminLeadAlertHtml(
  lead: LeadEmailData,
  appBaseUrl: string,
  options: EmailRenderOptions = {}
): string {
  const logoSrc =
    options.logoSrc || `${appBaseUrl.replace(/\/$/, '')}/api/email/simply-biz-official-logo.png`;
  const formattedPhone = formatPhone(lead) || 'N/A';

  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#F3F5F9;font-family:Poppins,Arial,sans-serif;color:#0F172A;">
  <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;margin:0 auto;background:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #E2E8F0;">
    <tr>
      <td style="background:${SIMPLY_BIZ_EMAIL_BRAND.navy};padding:20px 26px;border-bottom:4px solid ${SIMPLY_BIZ_EMAIL_BRAND.orange};">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
          <tr>
            <td align="left" valign="middle">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="background:#FFFFFF;border-radius:8px;">
                <tr>
                  <td style="padding:8px 14px;">
                    <img src="${escapeHtml(logoSrc)}" alt="Simply Biz" width="112" height="64" style="display:block;border:0;width:112px;height:64px;color:${SIMPLY_BIZ_EMAIL_BRAND.navy};font-size:16px;font-weight:800;" />
                  </td>
                </tr>
              </table>
            </td>
            <td align="right" valign="middle">
              <span style="display:inline-block;background:${SIMPLY_BIZ_EMAIL_BRAND.orange};color:#FFFFFF;font-size:10px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;padding:6px 12px;border-radius:5px;">NEW LEAD ALERT</span>
              <p style="margin:8px 0 0 0;color:#E2E8F0;font-size:12px;font-weight:600;">${escapeHtml(SIMPLY_BIZ_EMAIL_BRAND.domain)} · ${escapeHtml(lead.source || 'Website')}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 26px;font-size:13px;line-height:1.7;">
        <table width="100%" cellspacing="0" cellpadding="6" border="0" style="border-collapse:collapse;">
          <tr><td style="color:#64748B;width:160px;">Reference ID</td><td><strong style="color:${SIMPLY_BIZ_EMAIL_BRAND.orange};font-family:'Courier New',monospace;">${escapeHtml(lead.trackingCode || 'N/A')}</strong></td></tr>
          <tr><td style="color:#64748B;">Full Name</td><td><strong>${escapeHtml(lead.fullName)}</strong></td></tr>
          <tr><td style="color:#64748B;">Email</td><td><a href="mailto:${escapeHtml(lead.email)}" style="color:${SIMPLY_BIZ_EMAIL_BRAND.navy};">${escapeHtml(lead.email)}</a></td></tr>
          <tr><td style="color:#64748B;">Phone / WhatsApp</td><td>${escapeHtml(formattedPhone)}</td></tr>
          <tr><td style="color:#64748B;">Jurisdiction</td><td><strong style="color:${SIMPLY_BIZ_EMAIL_BRAND.navy};">${escapeHtml(lead.jurisdiction || 'N/A')}</strong></td></tr>
          <tr><td style="color:#64748B;">Package / Activity</td><td>${escapeHtml(lead.packageName || 'N/A')} · ${escapeHtml(lead.businessActivity || 'N/A')}</td></tr>
          <tr><td style="color:#64748B;">Visa Count</td><td>${Math.max(0, Number(lead.visaCount) || 0)}</td></tr>
          <tr><td style="color:#64748B;">Estimated Value</td><td><strong style="color:${SIMPLY_BIZ_EMAIL_BRAND.orange};">${escapeHtml(formatAed(lead.estimatedTotalAed))}</strong></td></tr>
          <tr><td style="color:#64748B;">Traffic Source</td><td>${escapeHtml(lead.sourceType || 'organic')} ${lead.gclid ? `(GCLID: ${escapeHtml(lead.gclid)})` : ''}</td></tr>
          ${lead.utm_campaign ? `<tr><td style="color:#64748B;">Campaign</td><td>${escapeHtml(lead.utm_campaign)}</td></tr>` : ''}
          ${lead.message ? `<tr><td style="color:#64748B;vertical-align:top;">Notes / Message</td><td>${escapeHtml(lead.message)}</td></tr>` : ''}
        </table>
      </td>
    </tr>
    <tr>
      <td style="background:#F8FAFC;border-top:1px solid #E2E8F0;padding:12px 26px;font-size:11px;color:#64748B;">
        Internal notification sent by <strong style="color:${SIMPLY_BIZ_EMAIL_BRAND.navy};">${SIMPLY_BIZ_EMAIL_BRAND.name}</strong> (${SIMPLY_BIZ_EMAIL_BRAND.domain}). Customer attachment is included only on the welcome email.
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildProposalEml(lead: LeadEmailData, appBaseUrl: string): string {
  const html = buildWelcomeProposalHtml(lead, appBaseUrl);
  const subject = `Inquiry Confirmed — Ref ${lead.trackingCode || 'SBZ'} | Simply Biz`;
  const mixedBoundary = `sbz_mixed_${Date.now()}`;
  const altBoundary = `sbz_alt_${Date.now()}`;
  const cleanTo = (lead.email || '').replace(/[\r\n]/g, '');
  const cleanSubj = subject.replace(/[\r\n]/g, '');

  const parts: string[] = [
    `From: ${SIMPLY_BIZ_EMAIL_BRAND.name} <${SIMPLY_BIZ_EMAIL_BRAND.email}>`,
    `To: ${cleanTo}`,
    `Reply-To: ${SIMPLY_BIZ_EMAIL_BRAND.email}`,
    `Subject: ${cleanSubj}`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/mixed; boundary="${mixedBoundary}"`,
    ``,
    `--${mixedBoundary}`,
    `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    ``,
    `--${altBoundary}`,
    `Content-Type: text/plain; charset=UTF-8`,
    ``,
    `Dear ${lead.fullName || 'Valued Client'},`,
    ``,
    `Thank you for choosing Simply Biz. We help entrepreneurs, investors, and businesses set up in Dubai and across the UAE guiding you from choosing a business structure through to your licence, visa, and corporate bank account application. Our official Simply Biz Company Profile is attached to this email.`,
    ``,
    `Reference ID: ${lead.trackingCode || 'SBZ'}`,
    `Jurisdiction: ${lead.jurisdiction || 'Free Zone'}`,
    `Package: ${lead.packageName || 'UAE Business Setup'}`,
    `Estimated Total: ${formatAed(lead.estimatedTotalAed)}`,
    ``,
    `WhatsApp: https://wa.me/${SIMPLY_BIZ_EMAIL_BRAND.whatsappDigits}`,
    `Website: ${SIMPLY_BIZ_EMAIL_BRAND.websiteUrl}`,
    `Email: ${SIMPLY_BIZ_EMAIL_BRAND.email}`,
    ``,
    `--${altBoundary}`,
    `Content-Type: text/html; charset=UTF-8`,
    ``,
    html,
    ``,
    `--${altBoundary}--`,
  ];

  const pdfPath = path.resolve(process.cwd(), 'public', SIMPLY_BIZ_EMAIL_BRAND.companyProfilePdfRelPath);
  if (fs.existsSync(pdfPath)) {
    const base64Pdf = fs.readFileSync(pdfPath).toString('base64').replace(/(.{76})/g, '$1\r\n');
    parts.push(
      ``,
      `--${mixedBoundary}`,
      `Content-Type: application/pdf; name="${SIMPLY_BIZ_EMAIL_BRAND.companyProfileAttachmentName}"`,
      `Content-Transfer-Encoding: base64`,
      `Content-Disposition: attachment; filename="${SIMPLY_BIZ_EMAIL_BRAND.companyProfileAttachmentName}"`,
      ``,
      base64Pdf
    );
  }

  parts.push(``, `--${mixedBoundary}--`, ``);
  return parts.join('\r\n');
}
