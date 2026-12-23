import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import express from 'express';
import { createApiApp } from './server/app.js';
import { generateSimplyBizProfilePdf } from './server/pdfGenerator.js';

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

async function startServer() {
  const app = createApiApp();

  // Ensure Company Profile PDF exists on disk for local dev and static hosting
  try {
    fs.mkdirSync(PUBLIC_DIR, { recursive: true });
    const pdfPath = path.resolve(PUBLIC_DIR, 'company-profile.pdf');
    if (!fs.existsSync(pdfPath)) {
      fs.writeFileSync(pdfPath, generateSimplyBizProfilePdf());
    }
  } catch (err) {
    console.warn('Could not write static company-profile.pdf:', err);
  }

  // Vite dev middleware vs static production build
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(DIST_DIR);
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Simply Biz UAE server listening on http://localhost:${PORT} (${isProd ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Server boot failure:', err);
  process.exit(1);
});
