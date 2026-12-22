import type {
  BlogPost,
  CmsLandingConfig,
  InventoryItem,
  NavMenuItem,
} from './types';

export const USD_EXCHANGE_RATE = 3.6725;

export const BOOTSTRAPPED_ADMIN_EMAILS = [
  'falcondev60@gmail.com',
  'info@simply-biz.com',
  'anasicm@gmail.com',
  'shafiq.rehman31@gmail.com',
];

export const BUSINESS_ACTIVITIES = [
  'E-Commerce & Online Trading',
  'Software, SaaS & IT Services',
  'Management Consulting',
  'Digital Marketing & Media',
  'General Trading',
  'Real Estate Brokerage / Advisory',
  'Holding Company',
] as const;

export const COUNTRY_DIAL_CODES = [
  { code: '+971', label: 'UAE (+971)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+1', label: 'US / Canada (+1)' },
  { code: '+91', label: 'India (+91)' },
  { code: '+92', label: 'Pakistan (+92)' },
  { code: '+966', label: 'Saudi Arabia (+966)' },
  { code: '+20', label: 'Egypt (+20)' },
  { code: '+49', label: 'Germany (+49)' },
  { code: '+33', label: 'France (+33)' },
  { code: '+61', label: 'Australia (+61)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+27', label: 'South Africa (+27)' },
  { code: '+234', label: 'Nigeria (+234)' },
  { code: '+7', label: 'Kazakhstan / CIS (+7)' },
];

export const PARTNER_AUTHORITIES = [
  'Dubai Economy (DET)',
  'Meydan Free Zone',
  'IFZA Dubai',
  'DMCC',
  'RAKEZ',
  'SHAMS',
  'Ajman Free Zone',
  'DAFZA',
  'Dubai South',
  'ADGM',
  'Wio Business',
  'Mashreq NeoBiz',
  'RAKBANK',
  'Emirates NBD',
];

export const DEFAULT_CMS_CONFIG: CmsLandingConfig = {
  siteName: 'Simply Biz',
  heroHeadline: 'Dubai Company Formation in 48 Hours',
  heroSubheadline:
    'Transparent Free Zone and Dubai Mainland (DET) licensing with itemized authority-versus-service fees, 2-year investor visas, and pre-vetted corporate banking.',
  promoNotice: '2026 Founding Offer · Zero hidden markup on UAE government authority receipts',
  phoneDisplay: '+971 52 732 9994',
  whatsappNumber: '971527329994',
  businessEmail: 'info@simply-biz.com',
  officeAddress: 'Regal Tower, 14th Floor, 1501, Al Mustaqbal Street, Business Bay, Dubai',
  officeHours: 'Mon–Sat · 09:00–19:00 GST (Dubai)',
  footerNotice:
    'Simply Biz UAE is a Dubai-based corporate services and business setup consultancy assisting founders with UAE Free Zone and Mainland licensing, residency visas, and banking introductions.',
  zeroVisaPriceAed: 5999,
  oneVisaPriceAed: 10500,
  mainlandPriceAed: 10999,
  showGoogleReviews: true,
  googleRating: 4.9,
  googleReviewCount: 318,
  googleProfileUrl: 'https://maps.google.com/?q=Regal+Tower+Business+Bay+Dubai',
  showCompanyCredentials: true,
  yearsInBusiness: '9+ Years',
  tradeLicense: 'DET Commercial License · Business Bay, Dubai',
  companyStory:
    'Founded in Business Bay, Dubai, Simply Biz UAE streamlines incorporation for international founders, digital agencies, SaaS builders, and trading companies. Every quote separates government authority receipts from our fixed advisory fee so you know the exact Year 1 and Year 2 renewal cost before paying a dirham.',
  socialLinks: {
    linkedin: 'https://linkedin.com',
    instagram: 'https://instagram.com',
    x: 'https://x.com',
    youtube: 'https://youtube.com',
    facebook: 'https://facebook.com',
  },
  reviews: [
    {
      id: 'rev-1',
      name: 'David Kensington',
      role: 'Founder',
      company: 'NorthBridge SaaS FZ-LLC',
      rating: 5,
      quote:
        'Received our trade license in under two days and opened a Wio Business account the following week. The fee split table matched every government receipt to the dirham.',
    },
    {
      id: 'rev-2',
      name: 'Nadia Al-Mansoor',
      role: 'Managing Director',
      company: 'Crestline Advisory LLC',
      rating: 5,
      quote:
        'Moved our consulting practice to Dubai Mainland (DET) with zero surprises. Tariq and the team handled tenancy Ejari, investor visa typing, and corporate tax registration seamlessly.',
    },
    {
      id: 'rev-3',
      name: 'Rohan Mehta',
      role: 'Co-Founder',
      company: 'CartFlow E-Commerce',
      rating: 5,
      quote:
        'Clear WhatsApp updates at every stage of the tracker. Best part was pre-vetting our KYC pack before applying to Mashreq NeoBiz — approved on the first pass.',
    },
  ],
  teamMembers: [
    {
      id: 'tm-1',
      name: 'Tariq Al-Hashimi',
      role: 'Head of Company Formation',
      specialty: 'Dubai Mainland (DET) & IFZA Structuring',
      photoUrl: '/src/assets/images/advisor_tariq_1797952639521.jpg',
    },
    {
      id: 'tm-2',
      name: 'Sarah Lindqvist',
      role: 'Senior Corporate Advisor',
      specialty: 'International Founders, Holdings & Tax',
      photoUrl: '/src/assets/images/advisor_sarah_1797952639112.jpg',
    },
    {
      id: 'tm-3',
      name: 'Rafiq Qureshi',
      role: 'Director of Banking & Compliance',
      specialty: 'Wio, Mashreq, RAKBANK & ENBD KYC',
      photoUrl: '/src/assets/images/advisor_rafiq_1797952640436.jpg',
    },
  ],
};

export const DEFAULT_NAV_ITEMS: NavMenuItem[] = [
  { id: 'nav-home', label: 'Home', slug: '/', order: 1, visible: true },
  { id: 'nav-fz', label: 'Free Zones', slug: '/free-zones', order: 2, visible: true },
  { id: 'nav-mainland', label: 'Mainland', slug: '/mainland', order: 3, visible: true },
  { id: 'nav-banking', label: 'Banking', slug: '/banking', order: 4, visible: true },
  { id: 'nav-guides', label: 'Guides', slug: '/guides', order: 5, visible: true },
];

export const DEFAULT_INVENTORY: InventoryItem[] = [
  {
    id: 'pkg_0visa',
    name: '0-Visa Free Zone License Allocation',
    category: 'license',
    jurisdiction: 'Free Zone',
    available: 18,
    total: 30,
    lowThreshold: 5,
    alertChannel: 'info@simply-biz.com',
    enabled: true,
  },
  {
    id: 'pkg_1visa',
    name: '1-Visa Free Zone All-Inclusive Pool',
    category: 'license',
    jurisdiction: 'Free Zone',
    available: 12,
    total: 25,
    lowThreshold: 4,
    alertChannel: 'info@simply-biz.com',
    enabled: true,
  },
  {
    id: 'pkg_mainland',
    name: 'Dubai Mainland Instant Setup (DET)',
    category: 'license',
    jurisdiction: 'Mainland',
    available: 9,
    total: 20,
    lowThreshold: 4,
    alertChannel: 'info@simply-biz.com',
    enabled: true,
  },
  {
    id: 'slot_banking',
    name: 'Priority Bank KYC Onboarding Slots',
    category: 'banking',
    jurisdiction: 'All UAE',
    available: 14,
    total: 25,
    lowThreshold: 5,
    alertChannel: 'info@simply-biz.com',
    enabled: true,
  },
  {
    id: 'slot_medical',
    name: 'VIP Medical & Emirates ID Typing Vouchers',
    category: 'medical',
    jurisdiction: 'Dubai',
    available: 3,
    total: 20,
    lowThreshold: 5,
    alertChannel: 'info@simply-biz.com',
    enabled: true,
  },
];

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: 'guide-fz-vs-mainland',
    title: 'Dubai Free Zone vs. Mainland (DET): Which License Fits in 2026?',
    slug: 'dubai-free-zone-vs-mainland-2026',
    category: 'Jurisdiction Guide',
    excerpt:
      'Compare ownership rules, physical office requirements, onshore trading rights, and Year 2 renewals before locking your UAE trade license.',
    content: `Choosing between a UAE Free Zone and Dubai Mainland (DET) comes down to where your customers sit and how you plan to operate over the next 24 months.\n\n**When Free Zone makes sense**\nFree Zones such as Meydan, IFZA, RAKEZ, SHAMS, and DMCC are built for digital businesses, e-commerce sellers, management consultants, SaaS firms, and holding entities serving international clients. Incorporation is fast, entry pricing starts at AED 5,999 with zero visa quota, and physical office leases are rarely required.\n\n**When Dubai Mainland (DET) is better**\nIf your business sells directly to UAE residents or corporate clients inside Dubai, opens a physical retail storefront, bids on government tenders, or needs flexible headcount expansion, Mainland (DET) provides direct onshore market access with 100% foreign ownership for most commercial and professional activities.\n\n**Renewal math matters**\nAlways ask for the Year 2 renewal figure upfront. At Simply Biz UAE, we itemize government authority receipts alongside our fixed service fee so renewals stay predictable.`,
    author: 'Tariq Al-Hashimi',
    readTime: '5 min read',
    status: 'published',
    publishedAt: '2026-11-12',
  },
  {
    id: 'guide-corporate-banking',
    title: 'UAE Corporate Banking Checklist: Wio, Mashreq NeoBiz, RAKBANK & ENBD',
    slug: 'uae-corporate-banking-checklist',
    category: 'Corporate Banking',
    excerpt:
      'A practical compliance checklist to get your AED/USD business bank account approved on the first submission without delays.',
    content: `Bank account approval in Dubai is straightforward when your KYC pack answers a compliance officer's questions before they have to ask.\n\n**Core Documents Required**\n1. Valid Trade License, Certificate of Incorporation, and Memorandum of Association (MOA)\n2. Passport, UAE visa page, and Emirates ID for every shareholder and authorized signatory\n3. Six-month personal or existing company bank statements showing clean source of funds\n4. Concise one-page business model overview listing top suppliers, client countries, and expected monthly turnover\n\n**Digital vs. Traditional Banks**\nDigital platforms like Wio Business and Mashreq NeoBiz are often fastest for newly formed SMEs and consulting firms (typically 3–5 business days post-EID). Traditional tiers like RAKBANK and Emirates NBD are ideal when you require multi-currency trade finance, physical cheque books, or high monthly wire limits.`,
    author: 'Rafiq Qureshi',
    readTime: '6 min read',
    status: 'published',
    publishedAt: '2026-11-28',
  },
  {
    id: 'guide-corporate-tax',
    title: 'UAE 9% Corporate Tax & VAT Rules Every New Founder Should Know',
    slug: 'uae-corporate-tax-and-vat-rules',
    category: 'Tax & Compliance',
    excerpt:
      'Understand the AED 375,000 0% profit threshold, Qualifying Free Zone Person rules, mandatory FTA registration timelines, and 5% VAT.',
    content: `The UAE remains one of the most tax-efficient jurisdictions globally, with 0% personal income tax on salaries and dividends.\n\n**Corporate Tax Thresholds**\n- Taxable profits up to **AED 375,000** per year are taxed at **0%**.\n- Taxable profits exceeding **AED 375,000** are taxed at **9%**.\n- Qualifying Free Zone Persons earning qualifying income may continue to benefit from **0%** subject to economic substance and audited financial statements.\n\n**Mandatory Registration**\nEvery newly licensed UAE company must register for Corporate Tax with the Federal Tax Authority (FTA) within the published regulatory deadline to avoid late-registration administrative penalties. VAT (5%) becomes mandatory once annual taxable supplies cross AED 375,000 (voluntary registration starts at AED 187,500).`,
    author: 'Sarah Lindqvist',
    readTime: '4 min read',
    status: 'published',
    publishedAt: '2026-12-08',
  },
];

export const FREE_ZONE_CARDS = [
  {
    id: 'fz-budget',
    name: 'RAKEZ / SHAMS / Ajman Free Zone',
    region: 'Northern Emirates',
    dubaiEmirate: false,
    startingAed: 5999,
    renewalRange: 'AED 5,500 – 6,500',
    bestFor: 'Solo founders, e-commerce, digital agencies, remote consulting',
    speed: '24–48 Hours',
    highlights: ['0% personal tax & 100% foreign ownership', 'Up to 3–5 combined activities', 'No physical office required'],
  },
  {
    id: 'fz-meydan',
    name: 'Meydan Free Zone',
    region: 'Dubai Emirate',
    dubaiEmirate: true,
    startingAed: 12500,
    renewalRange: 'AED 12,500 – 14,000',
    bestFor: 'Dubai-prestige address, SaaS, media, international trading',
    speed: '48 Hours',
    highlights: ['Prime Dubai trade license address', 'Smooth Wio & Mashreq onboarding', 'Flexi-desk included'],
  },
  {
    id: 'fz-ifza',
    name: 'IFZA Dubai',
    region: 'Dubai Emirate',
    dubaiEmirate: true,
    startingAed: 12900,
    renewalRange: 'AED 12,900 – 15,200',
    bestFor: 'Multi-activity tech startups, consulting, holding structures',
    speed: '2–4 Business Days',
    highlights: ['Mix professional & commercial activities', 'Scalable visa quotas up to 6+', 'Dedicated Dubai Silicon Oasis prestige'],
  },
  {
    id: 'fz-dmcc',
    name: 'DMCC (JLT Dubai)',
    region: 'Dubai Emirate',
    dubaiEmirate: true,
    startingAed: 22500,
    renewalRange: 'AED 20,000 – 26,000',
    bestFor: 'Commodities, global trading, crypto/Web3, institutional firms',
    speed: '5–10 Business Days',
    highlights: ['Tier-1 globally recognized Free Zone', 'Strongest traditional bank acceptance', 'Jumeirah Lakes Towers business hub'],
  },
];

export const OPTIONAL_ADDONS = [
  { name: 'Additional 2-Year Investor / Employee Visa Allocation', priceAed: 2400, note: 'Per extra residency visa slot' },
  { name: 'Establishment Card & E-Channel Upgrade', priceAed: 1650, note: 'Required for visa processing' },
  { name: 'Medical Fitness & Emirates ID Biometrics Typing', priceAed: 1350, note: 'Includes VIP fast-track slot' },
  { name: 'Corporate Tax Registration (FTA)', priceAed: 500, note: 'Mandatory for all UAE entities' },
  { name: 'VAT Registration Advisory', priceAed: 1250, note: 'Required above AED 375k revenue' },
  { name: 'Corporate Bank KYC Pre-Vetting', priceAed: 0, note: 'Complimentary on 1-Visa & Mainland' },
];

export const FAQS = [
  {
    q: 'Are there any hidden fees beyond the quoted AED amount?',
    a: 'No. Every Simply Biz UAE quote separates direct government/authority receipts from our fixed service fee. We share official authority payment links or receipts so you verify every dirham paid.',
  },
  {
    q: 'What do Year 2 renewals typically cost?',
    a: 'Renewals generally mirror the base license fee without one-time setup or establishment registration charges. Budget AED 5,500–6,500 for Northern Emirates 0-Visa licenses, AED 8,500–10,500 for 1-Visa Free Zone packages, and AED 9,000–12,500 for Dubai Mainland (DET) renewals.',
  },
  {
    q: 'How fast can I open a UAE corporate bank account?',
    a: 'Once your trade license and Emirates ID are issued, digital business accounts (Wio Business, Mashreq NeoBiz) typically complete review within 3–5 working days with a clean KYC file. Traditional banks (RAKBANK, Emirates NBD) usually take 2–3 weeks.',
  },
  {
    q: 'How long does incorporation take from start to finish?',
    a: 'Electronic trade licenses are typically issued within 48 business hours of KYC clearance. Investor residency visas (entry permit, medical test, Emirates ID biometrics) take an additional 5–7 working days.',
  },
  {
    q: 'Should I choose a Free Zone or Dubai Mainland (DET)?',
    a: 'Pick a Free Zone for lower starting fees, remote setup, and international/digital revenue. Pick Dubai Mainland (DET) if you invoice local UAE onshore clients, operate physical retail, or bid on government contracts.',
  },
  {
    q: 'How do UAE personal and corporate taxes work?',
    a: 'The UAE levies 0% personal income tax. Corporate tax is 0% on taxable annual profits up to AED 375,000 and 9% on profits above AED 375,000. All companies must register with the Federal Tax Authority (FTA).',
  },
];

export const LEGAL_DOCUMENTS: Record<
  'privacy-policy' | 'terms-of-service' | 'refund-policy' | 'legal-disclaimer',
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Data Controller & UAE PDPL Compliance',
        body: 'Simply Biz UAE (simplybizuae.com), located at Regal Tower, 14th Floor, 1501, Al Mustaqbal Street, Business Bay, Dubai, processes personal data in accordance with the UAE Federal Decree-Law No. 45 of 2021 regarding the Protection of Personal Data (PDPL).',
      },
      {
        heading: '2. Information We Collect',
        body: 'When you use our Instant Cost Calculator, Contact form, or Zoya Setup Advisor callback form, we collect your name, email address, phone/WhatsApp number, country dial code, chosen jurisdiction, business activity, and marketing attribution metadata (such as UTM parameters or GCLID).',
      },
      {
        heading: '3. Public Progress Tracker Separation',
        body: 'Our public Formation Progress Tracker only exposes non-personally identifiable milestone data via an exact tracking code (e.g., SBZ-XXXXXX). Customer names, emails, phone numbers, and notes are stored strictly in protected administrative records.',
      },
      {
        heading: '4. Your Rights & Contact',
        body: 'You may request access, correction, or deletion of your personal data by emailing info@simply-biz.com or contacting our compliance desk on WhatsApp (+971 52 732 9994).',
      },
    ],
  },
  'terms-of-service': {
    title: 'Terms of Service',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Scope of Corporate Services',
        body: 'Simply Biz UAE provides advisory, documentation preparation, and filing coordination for UAE Free Zone and Dubai Mainland (DET) company formations, residency visas, tax registrations, and corporate banking introductions.',
      },
      {
        heading: '2. Quotes & Authority Determinations',
        body: 'Calculator figures are transparent estimates based on standard activity tiers. Final government fees, activity approvals, and visa clearances remain strictly subject to the discretion of the relevant UAE licensing authority, GDRFA, ICP, and partner banks.',
      },
      {
        heading: '3. Client Responsibilities',
        body: 'Clients must furnish accurate, valid KYC documentation including passports, corporate records, and truthful source-of-funds disclosures. Simply Biz UAE reserves the right to decline engagements that fail compliance screening.',
      },
    ],
  },
  'refund-policy': {
    title: 'Refund Policy',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Government & Third-Party Authority Fees',
        body: 'Fees already remitted to UAE government authorities, Free Zones, Dubai Economy (DET), immigration departments, or medical fitness centers are non-refundable once submitted.',
      },
      {
        heading: '2. Simply Biz Advisory Service Fees',
        body: 'If you cancel in writing prior to trade name reservation or authority portal filing, 100% of unused Simply Biz advisory service fees are refundable within 10 business days, minus payment gateway processing charges.',
      },
      {
        heading: '3. Banking & Visa Outcomes',
        body: 'Corporate bank account approvals and visa security clearances are governed solely by independent banks and UAE immigration authorities. We re-submit or recommend alternative partner banks at no extra service fee if an initial application is declined on policy fit.',
      },
    ],
  },
  'legal-disclaimer': {
    title: 'Legal Disclaimer',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Informational Content Only',
        body: 'Content published on simplybizuae.com, including founder guides, cost calculator outputs, and Zoya AI Setup Advisor responses, is provided for general informational purposes and does not constitute formal legal, tax, or investment advice.',
      },
      {
        heading: '2. Regulatory Changes',
        body: 'UAE Federal Tax Authority (FTA) guidance, Free Zone tariffs, and Mainland (DET) activity rules may change without prior notice. Always confirm final figures and tax obligations with a senior advisor prior to executing commercial commitments.',
      },
    ],
  },
};
