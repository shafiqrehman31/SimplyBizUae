/**
 * Pure TypeScript PDF-1.4 generator producing a real, multi-page
 * Simply Biz UAE Company Profile PDF with %PDF- magic bytes.
 * Used to write /public/company-profile.pdf and serve fallback bytes
 * from /company-profile.pdf, /booklet.pdf, and /api/booklet.pdf.
 */

function escapePdfText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function buildContentStream(commands: string[]): string {
  return commands.join('\n');
}

function textCmd(
  text: string,
  x: number,
  y: number,
  font: 'F1' | 'F2',
  size: number,
  rgb: [number, number, number]
): string {
  const [r, g, b] = rgb;
  return [
    'BT',
    `/${font} ${size} Tf`,
    `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`,
    `1 0 0 1 ${x} ${y} Tm`,
    `(${escapePdfText(text)}) Tj`,
    'ET',
  ].join('\n');
}

function rectCmd(
  x: number,
  y: number,
  w: number,
  h: number,
  rgb: [number, number, number]
): string {
  const [r, g, b] = rgb;
  return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg\n${x} ${y} ${w} ${h} re f`;
}

function lineCmd(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  rgb: [number, number, number]
): string {
  const [r, g, b] = rgb;
  return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG\n${width} w\n${x1} ${y1} m ${x2} ${y2} l S`;
}

export function generateSimplyBizProfilePdf(): Buffer {
  const NAVY: [number, number, number] = [0.0, 0.490, 0.620]; // #007D9E
  const ORANGE: [number, number, number] = [0.976, 0.376, 0.173]; // #F9602C
  const DARK: [number, number, number] = [0.059, 0.09, 0.165]; // #0F172A
  const SLATE: [number, number, number] = [0.392, 0.455, 0.545]; // #64748B
  const LIGHT_BG: [number, number, number] = [0.973, 0.98, 0.988]; // #F8FAFC
  const BORDER: [number, number, number] = [0.886, 0.91, 0.941]; // #E2E8F0
  const WHITE: [number, number, number] = [1, 1, 1];

  // Page 1: Cover + Executive Overview (A4: 595 x 842 pt)
  const page1 = buildContentStream([
    // Top Navy Cover Band
    rectCmd(0, 560, 595, 282, NAVY),
    rectCmd(0, 554, 595, 6, ORANGE),
    // Geometric Brand Mark
    rectCmd(48, 756, 36, 36, ORANGE),
    textCmd('SB', 56, 768, 'F2', 16, WHITE),
    textCmd('SIMPLY BIZ UAE', 96, 774, 'F2', 14, WHITE),
    textCmd('simplybizuae.com  |  Business Bay, Dubai', 96, 758, 'F1', 10, [0.78, 0.84, 0.95]),
    // Hero Title
    textCmd('Dubai Company Formation', 48, 684, 'F2', 30, WHITE),
    textCmd('in 48 Hours — Company Profile', 48, 648, 'F2', 24, [1, 0.72, 0.55]),
    textCmd(
      'Transparent UAE Free Zone & Mainland licensing, investor visas, corporate banking',
      48,
      610,
      'F1',
      11,
      [0.85, 0.89, 0.96]
    ),
    textCmd(
      'advisory, and tax compliance delivered from our Business Bay, Dubai desk.',
      48,
      594,
      'F1',
      11,
      [0.85, 0.89, 0.96]
    ),
    // Key Facts Grid
    rectCmd(48, 444, 155, 76, LIGHT_BG),
    rectCmd(48, 517, 155, 3, NAVY),
    textCmd('48 Hours', 62, 488, 'F2', 18, NAVY),
    textCmd('E-License Issuance', 62, 466, 'F1', 9.5, SLATE),
    rectCmd(220, 444, 155, 76, LIGHT_BG),
    rectCmd(220, 517, 155, 3, ORANGE),
    textCmd('AED 5,999', 234, 488, 'F2', 18, NAVY),
    textCmd('Starting Free Zone Fee', 234, 466, 'F1', 9.5, SLATE),
    rectCmd(392, 444, 155, 76, LIGHT_BG),
    rectCmd(392, 517, 155, 3, NAVY),
    textCmd('100%', 406, 488, 'F2', 18, NAVY),
    textCmd('Foreign Ownership', 406, 466, 'F1', 9.5, SLATE),
    // Section: About Simply Biz
    textCmd('01. Who We Are', 48, 404, 'F2', 15, NAVY),
    lineCmd(48, 396, 547, 396, 0.8, BORDER),
    textCmd(
      'Simply Biz UAE is a Dubai-based corporate services and business setup consultancy',
      48,
      374,
      'F1',
      10.5,
      DARK
    ),
    textCmd(
      'headquartered in Regal Tower, Business Bay. We help international founders, SMEs,',
      48,
      358,
      'F1',
      10.5,
      DARK
    ),
    textCmd(
      'consultants, and digital businesses incorporate across UAE Free Zones and Dubai',
      48,
      342,
      'F1',
      10.5,
      DARK
    ),
    textCmd(
      'Mainland (DET) with upfront authority-versus-service fee transparency.',
      48,
      326,
      'F1',
      10.5,
      DARK
    ),
    // 4-Step Process
    textCmd('02. Our 4-Step Formation Process', 48, 286, 'F2', 15, NAVY),
    lineCmd(48, 278, 547, 278, 0.8, BORDER),
    textCmd('Step 01  Consultation & Activity Fit', 48, 254, 'F2', 11, ORANGE),
    textCmd(
      'Match your business activities to the right Free Zone or Dubai Mainland (DET) license.',
      48,
      238,
      'F1',
      10,
      SLATE
    ),
    textCmd('Step 02  KYC & Authority Filing', 48, 212, 'F2', 11, ORANGE),
    textCmd(
      'Prepare passport documents, reserve your trade name, and submit regulatory applications.',
      48,
      196,
      'F1',
      10,
      SLATE
    ),
    textCmd('Step 03  48-Hour E-License Issue', 48, 170, 'F2', 11, ORANGE),
    textCmd(
      'Receive your official UAE Trade License, Certificate of Incorporation, and MOA.',
      48,
      154,
      'F1',
      10,
      SLATE
    ),
    textCmd('Step 04  Visa, Emirates ID & Banking Support', 48, 128, 'F2', 11, ORANGE),
    textCmd(
      'Complete medical fitness, biometrics, residency stamping, and corporate bank onboarding.',
      48,
      112,
      'F1',
      10,
      SLATE
    ),
    // Footer strip
    lineCmd(48, 60, 547, 60, 0.6, BORDER),
    textCmd(
      'Simply Biz UAE  |  Regal Tower, 14th Floor, 1501, Business Bay, Dubai  |  +971 52 732 9994',
      48,
      42,
      'F1',
      8.5,
      SLATE
    ),
    textCmd('Page 1 / 2', 505, 42, 'F2', 8.5, NAVY),
  ]);

  // Page 2: Packages, Authorities, Banking & Contact
  const page2 = buildContentStream([
    rectCmd(0, 790, 595, 52, NAVY),
    rectCmd(0, 786, 595, 4, ORANGE),
    textCmd('SIMPLY BIZ UAE  —  PACKAGES, BANKING & CONTACT', 48, 811, 'F2', 12, WHITE),
    textCmd('03. Transparent Setup Packages (AED)', 48, 746, 'F2', 15, NAVY),
    lineCmd(48, 738, 547, 738, 0.8, BORDER),
    // Table header
    rectCmd(48, 704, 499, 26, LIGHT_BG),
    textCmd('Package Name', 58, 714, 'F2', 9.5, NAVY),
    textCmd('Gov / Auth Fee', 252, 714, 'F2', 9.5, NAVY),
    textCmd('Service Fee', 345, 714, 'F2', 9.5, NAVY),
    textCmd('Total AED', 420, 714, 'F2', 9.5, NAVY),
    textCmd('Renewal Range', 482, 714, 'F2', 9.5, NAVY),
    // Row 1
    textCmd('0-Visa Free Zone License', 58, 684, 'F2', 9.5, DARK),
    textCmd('AED 5,200', 252, 684, 'F1', 9.5, SLATE),
    textCmd('AED 799', 345, 684, 'F1', 9.5, SLATE),
    textCmd('AED 5,999', 420, 684, 'F2', 9.5, NAVY),
    textCmd('AED 5,500 - 6,500', 482, 684, 'F1', 8.5, SLATE),
    lineCmd(48, 672, 547, 672, 0.5, BORDER),
    // Row 2
    textCmd('1-Visa Free Zone (All-Inclusive)', 58, 652, 'F2', 9.5, DARK),
    textCmd('AED 8,700', 252, 652, 'F1', 9.5, SLATE),
    textCmd('AED 1,800', 345, 652, 'F1', 9.5, SLATE),
    textCmd('AED 10,500', 420, 652, 'F2', 9.5, NAVY),
    textCmd('AED 8,500 - 10,500', 482, 652, 'F1', 8.5, SLATE),
    lineCmd(48, 640, 547, 640, 0.5, BORDER),
    // Row 3
    textCmd('Dubai Mainland Instant Setup (DET)', 58, 620, 'F2', 9.5, DARK),
    textCmd('AED 8,999', 252, 620, 'F1', 9.5, SLATE),
    textCmd('AED 2,000', 345, 620, 'F1', 9.5, SLATE),
    textCmd('AED 10,999', 420, 620, 'F2', 9.5, NAVY),
    textCmd('AED 9,000 - 12,500', 482, 620, 'F1', 8.5, SLATE),
    lineCmd(48, 608, 547, 608, 0.5, BORDER),

    // Authorities
    textCmd('04. Partner Authorities & Banking Ecosystem', 48, 568, 'F2', 15, NAVY),
    lineCmd(48, 560, 547, 560, 0.8, BORDER),
    textCmd('UAE Free Zones & Authorities:', 48, 536, 'F2', 10.5, DARK),
    textCmd(
      'Dubai Economy (DET), Meydan Free Zone, IFZA Dubai, DMCC, RAKEZ, SHAMS, Ajman Free Zone,',
      48,
      518,
      'F1',
      9.8,
      SLATE
    ),
    textCmd('DAFZA, Dubai South, and ADGM.', 48, 503, 'F1', 9.8, SLATE),
    textCmd('Corporate Banking Onboarding:', 48, 476, 'F2', 10.5, DARK),
    textCmd(
      'Wio Business, Mashreq NeoBiz, RAKBANK, and Emirates NBD — full KYC dossier preparation,',
      48,
      458,
      'F1',
      9.8,
      SLATE
    ),
    textCmd('UBO verification, and dedicated compliance pre-vetting prior to submission.', 48, 443, 'F1', 9.8, SLATE),

    // Tax & Add-Ons
    textCmd('05. Optional Compliance & Visa Add-Ons', 48, 404, 'F2', 15, NAVY),
    lineCmd(48, 396, 547, 396, 0.8, BORDER),
    textCmd('- Additional 2-Year Investor / Employee Visa Allocation (AED 2,400 / visa)', 48, 372, 'F1', 10, DARK),
    textCmd('- Establishment Card & E-Channel Upgrade (AED 1,650)', 48, 354, 'F1', 10, DARK),
    textCmd('- Medical Fitness & Emirates ID Biometrics Typing (AED 1,350)', 48, 336, 'F1', 10, DARK),
    textCmd('- Corporate Tax Registration with Federal Tax Authority (AED 500)', 48, 318, 'F1', 10, DARK),
    textCmd('- VAT Registration Advisory (AED 1,250)', 48, 300, 'F1', 10, DARK),
    textCmd('- Corporate Bank KYC Pre-Vetting & Account File (Complimentary on 1-Visa & Mainland)', 48, 282, 'F1', 10, DARK),

    // Direct Contact Box
    rectCmd(48, 128, 499, 118, NAVY),
    rectCmd(48, 242, 499, 4, ORANGE),
    textCmd('Ready to Launch Your UAE Company?', 68, 212, 'F2', 15, WHITE),
    textCmd('Direct Phone / WhatsApp:  +971 52 732 9994', 68, 188, 'F2', 10.5, [1, 0.78, 0.62]),
    textCmd('Business Email:  info@simply-biz.com', 68, 170, 'F1', 10, WHITE),
    textCmd('Website:  https://simplybizuae.com', 68, 152, 'F1', 10, WHITE),
    textCmd(
      'Office:  Regal Tower, 14th Floor, 1501, Al Mustaqbal St, Business Bay, Dubai  |  Mon-Sat 09:00-19:00 GST',
      68,
      136,
      'F1',
      8.5,
      [0.78, 0.84, 0.95]
    ),

    // Footer strip
    lineCmd(48, 60, 547, 60, 0.6, BORDER),
    textCmd(
      'Simply Biz UAE  |  Prices indicative and subject to final authority approval & activity classification.',
      48,
      42,
      'F1',
      8.2,
      SLATE
    ),
    textCmd('Page 2 / 2', 505, 42, 'F2', 8.5, NAVY),
  ]);

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 7 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 8 0 R >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `7 0 obj\n<< /Length ${Buffer.byteLength(page1, 'utf8')} >>\nstream\n${page1}\nendstream\nendobj\n`,
    `8 0 obj\n<< /Length ${Buffer.byteLength(page2, 'utf8')} >>\nstream\n${page2}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
}
