import fs from 'fs';
import path from 'path';
import express, { type Express, type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { generateSimplyBizProfilePdf } from './pdfGenerator.js';
import { buildCrmPayload, forwardLeadToCustomCrm } from './customCrm.js';
import { buildProposalEml, buildWelcomeProposalHtml } from './emailTemplates.js';
import { dispatchLeadEmails, getEmailStatus } from './mailer.js';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function resolveAppBaseUrl(req: Request): string {
  if (process.env.APP_URL && process.env.APP_URL.startsWith('http')) {
    return process.env.APP_URL.replace(/\/$/, '');
  }
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'www.simplybizuae.com').split(',')[0].trim();
  return `${proto}://${host}`;
}

function serveProfilePdf(_req: Request, res: Response) {
  const staticPdfPath = path.resolve(PUBLIC_DIR, 'company-profile.pdf');
  const buf = fs.existsSync(staticPdfPath)
    ? fs.readFileSync(staticPdfPath)
    : generateSimplyBizProfilePdf();

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'inline; filename="simplybizuae-company-profile.pdf"');
  res.setHeader('Content-Length', String(buf.length));
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(buf);
}

function buildAdvisorFallbackReply(message: string): string {
  const q = message.toLowerCase();
  if (q.includes('price') || q.includes('cost') || q.includes('how much') || q.includes('aed')) {
    return 'Our transparent packages start at AED 5,999 for a 0-Visa Free Zone License, AED 10,500 for an all-inclusive 1-Visa Free Zone setup, and AED 10,999 for Dubai Mainland (DET). Each additional 2-year visa is estimated separately including Establishment Card and Emirates ID typing. You can test exact numbers in our Instant Cost Calculator on the home page, or leave your WhatsApp number below for an itemized quote.';
  }
  if (q.includes('bank') || q.includes('wio') || q.includes('mashreq') || q.includes('enbd') || q.includes('rakbank')) {
    return 'We support corporate bank account onboarding with Wio Business, Mashreq NeoBiz, RAKBANK, and Emirates NBD. Digital banks like Wio typically review clean dossiers in 3–5 working days after trade license and Emirates ID issuance. Traditional banks require a full KYC pack, UBO disclosure, and proof of business model — all complimentary with our 1-Visa and Mainland packages.';
  }
  if (q.includes('mainland') || q.includes('free zone') || q.includes('det') || q.includes('ifza') || q.includes('meydan')) {
    return 'Choose a Free Zone (Meydan, IFZA, RAKEZ, SHAMS, DMCC) for fast remote incorporation, lower entry cost, and international/digital activities. Choose Dubai Mainland (DET) if you plan to trade directly inside the local UAE market, bid on government contracts, or open a physical retail storefront. Both allow 100% foreign ownership.';
  }
  if (q.includes('tax') || q.includes('vat') || q.includes('corporate tax')) {
    return 'The UAE has 0% personal income tax. Corporate tax is 0% on taxable business profits up to AED 375,000 per year and 9% above that threshold. Mandatory Corporate Tax registration with the FTA is required for all UAE entities (our desk handles filing for AED 500). VAT registration (5%) is mandatory once annual taxable supplies exceed AED 375,000.';
  }
  if (q.includes('visa') || q.includes('emirates id') || q.includes('time') || q.includes('how long') || q.includes('48')) {
    return 'Trade license issuance takes approximately 48 business hours after KYC approval. Residency visas (entry permit, medical fitness test, Emirates ID biometrics, and visa stamping) typically complete within 5–7 working days inside the UAE.';
  }
  return 'I am Zoya, Simply Biz UAE’s setup advisor. I can help you compare Free Zone vs. Dubai Mainland (DET), estimate exact AED setup costs, plan your 2-year investor visa, or prepare for corporate banking with Wio, Mashreq NeoBiz, RAKBANK, and Emirates NBD. What activity are you planning to launch?';
}

const ADVISOR_SYSTEM_INSTRUCTION = `You are Zoya, the concise, authoritative Dubai business setup advisor for Simply Biz UAE (simplybizuae.com), located at Regal Tower, 14th Floor, 1501, Al Mustaqbal Street, Business Bay, Dubai.
Key facts:
- Phone & WhatsApp: +971 52 732 9994 | Email: info@simply-biz.com | Hours: Mon-Sat 09:00-19:00 GST.
- Packages: 0-Visa Free Zone License AED 5,999; 1-Visa Free Zone (All-Inclusive) AED 10,500; Dubai Mainland Instant Setup (DET) AED 10,999.
- Partner authorities: Dubai Economy (DET), Meydan Free Zone, IFZA Dubai, DMCC, RAKEZ, SHAMS, Ajman Free Zone, DAFZA, Dubai South, ADGM.
- Partner banks: Wio Business, Mashreq NeoBiz, RAKBANK, Emirates NBD.
- Timelines: 48-hour E-License issuance; 5-7 working days for investor visa & Emirates ID.
- Tax: 0% personal income tax; 0% corporate tax up to AED 375,000 profit and 9% above; FTA Corporate Tax registration AED 500; VAT mandatory above AED 375,000 turnover.
- Tone: Direct, clear, practical, warm professional English. Keep answers to 2-4 crisp sentences. Never invent hidden fees or fake government promises. Suggest using the inline callback form or WhatsApp (+971 52 732 9994) when the founder wants an exact quote.`;

async function handleAdvisorChat(req: Request, res: Response) {
  const { message, history } = req.body || {};
  const userMessage = typeof message === 'string' ? message.trim().slice(0, 1200) : '';
  if (!userMessage) {
    res.status(400).json({ error: 'Message is required.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.json({
      reply: buildAdvisorFallbackReply(userMessage),
      mode: 'knowledge_fallback',
    });
    return;
  }

  try {
    const safeHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .filter((h) => h && (h.role === 'user' || h.role === 'assistant') && typeof h.text === 'string')
          .map((h) => `${h.role === 'user' ? 'Founder' : 'Zoya'}: ${h.text.slice(0, 500)}`)
          .join('\n')
      : '';

    const promptInput = safeHistory
      ? `Recent conversation:\n${safeHistory}\n\nFounder: ${userMessage}`
      : userMessage;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: promptInput,
      system_instruction: ADVISOR_SYSTEM_INSTRUCTION,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const reply = interaction.output_text?.trim() || buildAdvisorFallbackReply(userMessage);
    res.json({ reply, mode: 'gemini' });
  } catch (err) {
    console.error('Gemini advisor error:', err instanceof Error ? err.message : err);
    res.json({
      reply: buildAdvisorFallbackReply(userMessage),
      mode: 'knowledge_fallback',
    });
  }
}

async function syncToPipedrive(leadInput: Record<string, unknown>) {
  const token = process.env.PIPEDRIVE_API_TOKEN?.trim();
  const domain = process.env.PIPEDRIVE_COMPANY_DOMAIN?.trim().replace(/\.pipedrive\.com$/i, '');
  if (!token) {
    return { configured: false, synced: false, status: 'skipped' as const, error: 'PIPEDRIVE_API_TOKEN not configured' };
  }

  const baseUrl = domain ? `https://${domain}.pipedrive.com/api/v1` : 'https://api.pipedrive.com/v1';
  const crm = buildCrmPayload(leadInput);

  try {
    // 1. Create Person
    const personResp = await fetch(`${baseUrl}/persons?api_token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: crm.fullName,
        email: crm.email ? [{ value: crm.email, primary: true }] : undefined,
        phone: crm.phone ? [{ value: crm.phone, primary: true }] : undefined,
      }),
    });
    const personJson = (await personResp.json()) as { success?: boolean; data?: { id?: number }; error?: string };
    const personId = personJson?.data?.id ? String(personJson.data.id) : '';

    // 2. Create AED Deal
    const dealResp = await fetch(`${baseUrl}/deals?api_token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `${crm.fullName} — ${crm.packageName} (${crm.trackingCode || crm.leadRef})`,
        value: crm.dealValueAed,
        currency: 'AED',
        person_id: personId ? Number(personId) : undefined,
      }),
    });
    const dealJson = (await dealResp.json()) as { success?: boolean; data?: { id?: number }; error?: string };
    const dealId = dealJson?.data?.id ? String(dealJson.data.id) : '';

    // 3. Add Attribution Note
    if (dealId) {
      await fetch(`${baseUrl}/notes?api_token=${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deal_id: Number(dealId),
          content: [
            `<b>Ref:</b> ${crm.trackingCode || crm.leadRef}`,
            `<b>Jurisdiction:</b> ${crm.jurisdiction} (${crm.authority})`,
            `<b>Activity:</b> ${crm.businessActivity} | Visas: ${crm.visaCount}`,
            `<b>Source:</b> ${crm.leadChannel} (${crm.sourceType})`,
            crm.gclid ? `<b>GCLID:</b> ${crm.gclid}` : '',
            crm.utm_campaign ? `<b>UTM Campaign:</b> ${crm.utm_campaign}` : '',
            crm.notes ? `<b>Notes:</b> ${crm.notes}` : '',
          ]
            .filter(Boolean)
            .join('<br/>'),
        }),
      });
    }

    if (!dealResp.ok || !dealJson.success) {
      return {
        configured: true,
        synced: false,
        status: 'failed' as const,
        personId,
        error: dealJson?.error || `Pipedrive HTTP ${dealResp.status}`,
      };
    }

    return {
      configured: true,
      synced: true,
      status: 'synced' as const,
      personId,
      dealId,
    };
  } catch (err) {
    return {
      configured: true,
      synced: false,
      status: 'failed' as const,
      error: err instanceof Error ? err.message : 'Pipedrive network error',
    };
  }
}

export function createApiApp(): Express {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'simplybizuae.com',
      timestamp: new Date().toISOString(),
    });
  });

  // PDF endpoints
  app.get('/company-profile.pdf', serveProfilePdf);
  app.get('/booklet.pdf', serveProfilePdf);
  app.get('/api/booklet.pdf', serveProfilePdf);

  // Email logo endpoints (exact full-color Simply Biz logo, trimmed to 348x200)
  const serveOfficialEmailLogo = (_req: Request, res: Response) => {
    const colorLogoPath = path.resolve(PUBLIC_DIR, 'simply-biz-com-logo-color.png');
    if (fs.existsSync(colorLogoPath)) {
      const buf = fs.readFileSync(colorLogoPath);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.send(buf);
      return;
    }
    const sourceLogoPath = path.resolve(PUBLIC_DIR, 'assets', 'aistudio', 'Simply-Biz-Logo-png_ca8d7e32.png');
    if (fs.existsSync(sourceLogoPath)) {
      const buf = fs.readFileSync(sourceLogoPath);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.send(buf);
      return;
    }
    res.status(404).end();
  };
  app.get('/api/email/simply-biz-official-logo.png', serveOfficialEmailLogo);
  app.get('/api/email/simply-biz-logo.png', serveOfficialEmailLogo);

  // AI Setup Advisor endpoints
  app.post('/api/google-bot', handleAdvisorChat);
  app.post('/api/whatsapp-bot', handleAdvisorChat);

  // Lead Key Event + Custom CRM forwarding
  app.post('/api/leads/key-event', async (req, res) => {
    const body = req.body || {};
    const crmResult = await forwardLeadToCustomCrm(body);
    res.json({
      ok: true,
      eventType: body.eventType || 'generate_lead',
      crm: {
        forwarded: crmResult.forwarded,
        skipped: crmResult.skipped,
        status: crmResult.status,
      },
    });
  });

  // Pipedrive Status & Sync
  app.get('/api/pipedrive/status', (_req, res) => {
    const configured = Boolean(process.env.PIPEDRIVE_API_TOKEN?.trim());
    res.json({
      configured,
      domain: process.env.PIPEDRIVE_COMPANY_DOMAIN?.trim() || '',
    });
  });

  app.post('/api/pipedrive/sync', async (req, res) => {
    const body = req.body || {};
    const [pipedrive, crm] = await Promise.all([
      syncToPipedrive(body),
      forwardLeadToCustomCrm(body),
    ]);
    res.json({
      ok: true,
      pipedrive,
      crm: {
        forwarded: crm.forwarded,
        skipped: crm.skipped,
        status: crm.status,
      },
    });
  });

  // Email status & dispatching
  app.get('/api/leads/email-status', (_req, res) => {
    res.json(getEmailStatus());
  });

  app.post('/api/leads/send-confirmation-email', async (req, res) => {
    const body = req.body || {};
    const recipient = typeof body.email === 'string' ? body.email.trim() : '';
    if (!EMAIL_PATTERN.test(recipient)) {
      res.status(400).json({ error: 'A valid recipient email is required.' });
      return;
    }
    const baseUrl = resolveAppBaseUrl(req);
    const result = await dispatchLeadEmails({ ...body, email: recipient }, baseUrl, { sendWelcome: true });
    res.json({ ok: true, result });
  });

  app.post('/api/contact/send-proposal', async (req, res) => {
    const body = req.body || {};
    const recipient = typeof body.email === 'string' ? body.email.trim() : '';
    if (!EMAIL_PATTERN.test(recipient)) {
      res.status(400).json({ error: 'A valid recipient email is required.' });
      return;
    }
    const baseUrl = resolveAppBaseUrl(req);
    const colorLogoPath = path.resolve(PUBLIC_DIR, 'simply-biz-com-logo-color.png');
    const sourceLogoPath = path.resolve(PUBLIC_DIR, 'assets', 'aistudio', 'Simply-Biz-Logo-png_ca8d7e32.png');
    const chosenLogoPath = fs.existsSync(colorLogoPath)
      ? colorLogoPath
      : fs.existsSync(sourceLogoPath)
        ? sourceLogoPath
        : '';
    const previewLogoSrc = chosenLogoPath
      ? `data:image/png;base64,${fs.readFileSync(chosenLogoPath).toString('base64')}`
      : `${baseUrl}/api/email/simply-biz-official-logo.png`;
    if (body.previewOnly) {
      res.json({
        ok: true,
        previewHtml: buildWelcomeProposalHtml(
          { ...body, email: recipient },
          baseUrl,
          { logoSrc: previewLogoSrc }
        ),
      });
      return;
    }
    const isManual = Boolean(body.isManualProposal);
    const result = await dispatchLeadEmails({ ...body, email: recipient }, baseUrl, {
      sendWelcome: true,
      isManualProposal: isManual,
    });
    res.json({
      ok: true,
      result,
      previewHtml: body.includePreview
        ? buildWelcomeProposalHtml({ ...body, email: recipient }, baseUrl, { logoSrc: previewLogoSrc })
        : undefined,
    });
  });

  app.post('/api/contact/proposal-eml', (req, res) => {
    const body = req.body || {};
    const baseUrl = resolveAppBaseUrl(req);
    const eml = buildProposalEml(body, baseUrl);
    const ref = String(body.trackingCode || body.leadRef || 'proposal').replace(/[^a-zA-Z0-9_-]/g, '');
    res.setHeader('Content-Type', 'message/rfc822; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="simplybiz-proposal-${ref}.eml"`);
    res.send(eml);
  });

  return app;
}
