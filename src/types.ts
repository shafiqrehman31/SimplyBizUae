export type JurisdictionType = 'Free Zone' | 'Mainland';

export type OrderStageStatus =
  | 'Quote Locked'
  | 'Submit Passport'
  | 'Name Approval'
  | 'E-License in 48h'
  | 'ID & Corporate Bank'
  | 'Active Company';

export const ORDER_STAGES: OrderStageStatus[] = [
  'Quote Locked',
  'Submit Passport',
  'Name Approval',
  'E-License in 48h',
  'ID & Corporate Bank',
  'Active Company',
];

export type InquiryStatus = 'New' | 'Proposal Sent' | 'Contacted' | 'Closed';

export interface FeeBreakdown {
  licenseFeeAed: number;
  establishmentAndServiceAed: number;
  visaAllocationAed: number;
  emiratesIdMedicalAed: number;
  bankSupportAed: number;
  totalAed: number;
  totalUsd: number;
  packageName: string;
}

export interface OrderRecord {
  id: string;
  trackingCode: string;
  fullName: string;
  email: string;
  countryCode: string;
  whatsappNumber: string;
  jurisdiction: JurisdictionType;
  authority: string;
  businessActivity: string;
  packageName: string;
  visaCount: number;
  estimatedTotalAed: number;
  status: OrderStageStatus;
  notes?: string;
  source: string;
  sourceType: 'google_ads' | 'organic' | 'referral';
  leadChannel?: string;
  pipedriveSyncStatus?: 'pending' | 'synced' | 'failed' | 'skipped';
  pipedriveDealId?: string;
  pipedrivePersonId?: string;
  pipedriveError?: string;
  gclid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  landingUrl?: string;
  referrer?: string;
  breakdown?: FeeBreakdown;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderStatusPublic {
  trackingCode: string;
  jurisdiction: JurisdictionType;
  authority: string;
  packageName: string;
  visaCount: number;
  status: OrderStageStatus;
  stageIndex: number;
  updatedAt?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'license' | 'visa' | 'banking' | 'medical';
  jurisdiction: string;
  available: number;
  total: number;
  lowThreshold: number;
  alertChannel: string;
  enabled: boolean;
  updatedAt?: string;
}

export interface AlertRecord {
  id: string;
  inventoryId: string;
  itemName: string;
  remaining: number;
  threshold: number;
  channel: string;
  acknowledged: boolean;
  createdAt?: string;
}

export interface FounderReview {
  id: string;
  name: string;
  role: string;
  company: string;
  rating: number;
  quote: string;
  avatarUrl?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  specialty: string;
  photoUrl?: string;
}

export interface SocialLinks {
  linkedin?: string;
  instagram?: string;
  x?: string;
  youtube?: string;
  facebook?: string;
}

export interface CmsLandingConfig {
  siteName: string;
  heroHeadline: string;
  heroSubheadline: string;
  promoNotice: string;
  phoneDisplay: string;
  whatsappNumber: string;
  businessEmail: string;
  officeAddress: string;
  officeHours: string;
  footerNotice: string;
  zeroVisaPriceAed: number;
  oneVisaPriceAed: number;
  mainlandPriceAed: number;
  showGoogleReviews: boolean;
  googleRating: number;
  googleReviewCount: number;
  googleProfileUrl: string;
  showCompanyCredentials: boolean;
  yearsInBusiness: string;
  tradeLicense: string;
  companyStory: string;
  headerLogoUrl?: string;
  footerLogoUrl?: string;
  faviconUrl?: string;
  socialLinks: SocialLinks;
  reviews: FounderReview[];
  teamMembers: TeamMember[];
}

export interface NavMenuItem {
  id: string;
  label: string;
  slug: string;
  order: number;
  visible: boolean;
  isCustomPage?: boolean;
  pageTitle?: string;
  pageSubtitle?: string;
  pageBody?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  author: string;
  readTime: string;
  status: 'draft' | 'published';
  publishedAt: string;
}

export interface ReportExportRecord {
  id: string;
  type: 'orders_csv' | 'analytics_summary' | 'inventory_audit' | 'pipedrive_sync_log';
  cadence: 'manual' | 'daily' | 'weekly';
  recordCount: number;
  summary: string;
  createdBy: string;
  createdAt?: string;
}

export interface ContactInquiry {
  id: string;
  leadRef: string;
  fullName: string;
  email: string;
  countryCode: string;
  phone: string;
  jurisdiction: string;
  serviceInterest: string;
  message: string;
  status: InquiryStatus;
  source: string;
  sourceType?: 'google_ads' | 'organic' | 'referral';
  estimatedTotalAed?: number;
  gclid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  landingUrl?: string;
  referrer?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LeadEventRecord {
  id: string;
  eventType: string;
  formName: string;
  trackingCode?: string;
  dealValueAed?: number;
  sourceType: 'google_ads' | 'organic' | 'referral';
  leadChannel?: string;
  gclid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  landingUrl?: string;
  referrer?: string;
  createdAt?: string;
}

export interface ThankYouSummary {
  trackingCode: string;
  fullName: string;
  email: string;
  phone: string;
  jurisdiction: string;
  packageName: string;
  businessActivity: string;
  visaCount: number;
  estimatedTotalAed: number;
  source: string;
  breakdown?: FeeBreakdown;
}
