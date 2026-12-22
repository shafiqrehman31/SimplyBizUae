import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  FileSpreadsheet,
  Globe,
  LogOut,
  Menu,
  MessageSquareText,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { auth, db, googleProvider, logFirestoreError, OperationType } from '../../firebase';
import {
  BOOTSTRAPPED_ADMIN_EMAILS,
  DEFAULT_BLOG_POSTS,
  DEFAULT_CMS_CONFIG,
  DEFAULT_INVENTORY,
  DEFAULT_NAV_ITEMS,
} from '../../constants';
import type {
  AlertRecord,
  BlogPost,
  CmsLandingConfig,
  ContactInquiry,
  InventoryItem,
  LeadEventRecord,
  NavMenuItem,
  OrderRecord,
  ReportExportRecord,
} from '../../types';
import { BrandLogo } from '../../components/BrandLogo';
import { OverviewTab } from './OverviewTab';
import { OrdersExportsTab } from './OrdersExportsTab';
import { InquiriesTab } from './InquiriesTab';
import { InventoryAlertsTab } from './InventoryAlertsTab';
import { PipedriveTab } from './PipedriveTab';
import { CmsBlogTab } from './CmsBlogTab';

type AdminTab = 'overview' | 'orders' | 'inquiries' | 'inventory' | 'pipedrive' | 'cms';

const TABS: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
  { id: 'overview', label: 'Overview & Analytics', icon: BarChart3 },
  { id: 'orders', label: 'Orders & Exports', icon: FileSpreadsheet },
  { id: 'inquiries', label: 'Contact Inquiries', icon: MessageSquareText },
  { id: 'inventory', label: 'Inventory & Alerts', icon: Boxes },
  { id: 'pipedrive', label: 'Pipedrive CRM', icon: RefreshCw },
  { id: 'cms', label: 'CMS & Blog', icon: Globe },
];

export function AdminConsole({
  cms,
  navItems,
  onExit,
}: {
  cms: CmsLandingConfig;
  navItems: NavMenuItem[];
  onExit: () => void;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authErr, setAuthErr] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Admin real-time streams
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [alerts, setAlerts] = useState<AlertRecord[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [exportsList, setExportsList] = useState<ReportExportRecord[]>([]);
  const [leadEvents, setLeadEvents] = useState<LeadEventRecord[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setIsAdmin(false);
      setAuthErr('');
      if (u) {
        const emailLower = (u.email || '').toLowerCase();
        const isBootstrapped = u.emailVerified && BOOTSTRAPPED_ADMIN_EMAILS.includes(emailLower);
        if (isBootstrapped) {
          setIsAdmin(true);
          void seedDefaultsIfEmpty(u);
        } else if (u.emailVerified) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', u.uid));
            if (adminSnap.exists()) {
              setIsAdmin(true);
              void seedDefaultsIfEmpty(u);
            } else {
              setAuthErr('Your account is signed in, but is not authorized in /admins.');
            }
          } catch {
            setAuthErr('Unable to verify admin permissions for this account.');
          }
        } else {
          setAuthErr('Your Google account email must be verified to access the Admin Console.');
        }
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  async function seedDefaultsIfEmpty(u: User) {
    try {
      const cmsSnap = await getDoc(doc(db, 'cmsLanding', 'main'));
      if (!cmsSnap.exists()) {
        const batch = writeBatch(db);
        batch.set(doc(db, 'cmsLanding', 'main'), DEFAULT_CMS_CONFIG);
        for (const item of DEFAULT_INVENTORY) {
          batch.set(doc(db, 'inventory', item.id), { ...item, updatedAt: new Date().toISOString() });
        }
        for (const nav of DEFAULT_NAV_ITEMS) {
          batch.set(doc(db, 'navMenuItems', nav.id), nav);
        }
        for (const post of DEFAULT_BLOG_POSTS) {
          batch.set(doc(db, 'blogPosts', post.id), post);
        }
        await batch.commit();
        await setDoc(
          doc(db, 'admins', u.uid),
          {
            email: (u.email || '').toLowerCase(),
            role: 'super_admin',
            displayName: (u.displayName || 'Admin').slice(0, 120),
            createdAt: new Date().toISOString(),
          },
          { merge: true }
        );
      }
    } catch (err) {
      logFirestoreError(err, OperationType.WRITE, 'initial_admin_seed');
    }
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const unsubs = [
      onSnapshot(
        query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(200)),
        (snap) => setOrders(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }))),
        (err) => logFirestoreError(err, OperationType.LIST, 'orders')
      ),
      onSnapshot(
        query(collection(db, 'contactInquiries'), orderBy('createdAt', 'desc'), limit(200)),
        (snap) => setInquiries(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactInquiry, 'id'>) }))),
        (err) => logFirestoreError(err, OperationType.LIST, 'contactInquiries')
      ),
      onSnapshot(
        query(collection(db, 'inventory'), limit(50)),
        (snap) => setInventory(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InventoryItem, 'id'>) }))),
        (err) => logFirestoreError(err, OperationType.LIST, 'inventory')
      ),
      onSnapshot(
        query(collection(db, 'alerts'), orderBy('createdAt', 'desc'), limit(50)),
        (snap) => setAlerts(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AlertRecord, 'id'>) }))),
        (err) => logFirestoreError(err, OperationType.LIST, 'alerts')
      ),
      onSnapshot(
        query(collection(db, 'blogPosts'), limit(100)),
        (snap) => setBlogPosts(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }))),
        (err) => logFirestoreError(err, OperationType.LIST, 'blogPosts')
      ),
      onSnapshot(
        query(collection(db, 'reportExports'), orderBy('createdAt', 'desc'), limit(60)),
        (snap) => setExportsList(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReportExportRecord, 'id'>) }))),
        (err) => logFirestoreError(err, OperationType.LIST, 'reportExports')
      ),
      onSnapshot(
        query(collection(db, 'leadEvents'), orderBy('createdAt', 'desc'), limit(100)),
        (snap) => setLeadEvents(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LeadEventRecord, 'id'>) }))),
        (err) => logFirestoreError(err, OperationType.LIST, 'leadEvents')
      ),
    ];
    return () => unsubs.forEach((fn) => fn());
  }, [authReady, isAdmin]);

  const handleSignIn = async () => {
    setAuthErr('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : 'Google Sign-In failed.');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFB] text-sm text-slate-600">
        Verifying admin session...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAFAFB] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center space-y-5">
          <div className="flex justify-center">
            <BrandLogo variant="light" customUrl={cms.headerLogoUrl} siteName={cms.siteName} className="h-20 w-20" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#007D9E]">Admin Console Access</h1>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Protected by Google Sign-In with email-verified RBAC against Simply Biz administrator records.
            </p>
          </div>
          {authErr && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-start gap-2 text-left">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authErr}</span>
            </div>
          )}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full py-3 px-4 rounded-xl bg-[#007D9E] hover:bg-[#006580] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Sign in with Google
            </button>
            {user && (
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Sign out ({user.email})
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="w-full py-2 text-xs font-medium text-slate-500 hover:text-[#007D9E] cursor-pointer"
            >
              Return to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const openAlerts = alerts.filter((a) => !a.acknowledged);

  return (
    <div className="min-h-screen bg-[#F4F6FA] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-[#007D9E] text-white flex-col shrink-0 sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-white/10">
          <BrandLogo variant="dark" customUrl={cms.footerLogoUrl} siteName={cms.siteName} className="h-16 w-16" />
          <p className="text-[11px] text-white/85 mt-2">Admin Operations Console</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'bg-[#F9602C] text-white' : 'text-white/90 hover:bg-white/15'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/15 space-y-2">
          <p className="text-[11px] text-white/85 truncate">{user.email}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onExit}
              className="flex-1 py-2 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
            >
              Public Site
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              aria-label="Sign out"
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-slate-950/60 flex">
          <aside className="w-64 bg-[#007D9E] text-white flex flex-col h-full">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <span className="font-bold text-sm">Admin Console</span>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {TABS.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => { setActiveTab(t.id); setDrawerOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      activeTab === t.id ? 'bg-[#F9602C] text-white' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">
        <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 cursor-pointer"
              aria-label="Open admin navigation drawer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-lg font-bold text-[#007D9E]">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h1>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="text-xs font-semibold text-slate-600 hover:text-[#007D9E] cursor-pointer whitespace-nowrap"
          >
            View Live Website
          </button>
        </div>

        {/* Low Inventory Banner */}
        {openAlerts.length > 0 && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3 text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#F9602C] shrink-0" />
              <span>
                <strong>{openAlerts.length} low-inventory alert{openAlerts.length === 1 ? '' : 's'}</strong> require attention.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className="font-bold text-[#007D9E] underline cursor-pointer whitespace-nowrap"
            >
              Review Pools
            </button>
          </div>
        )}

        <div className="p-4 sm:p-6 lg:p-8 flex-1">
          {activeTab === 'overview' && (
            <OverviewTab orders={orders} alerts={alerts} leadEvents={leadEvents} />
          )}
          {activeTab === 'orders' && (
            <OrdersExportsTab
              orders={orders}
              exportsList={exportsList}
              inventory={inventory}
              adminEmail={user.email || 'admin'}
            />
          )}
          {activeTab === 'inquiries' && <InquiriesTab inquiries={inquiries} />}
          {activeTab === 'inventory' && (
            <InventoryAlertsTab inventory={inventory} alerts={alerts} />
          )}
          {activeTab === 'pipedrive' && <PipedriveTab orders={orders} />}
          {activeTab === 'cms' && (
            <CmsBlogTab cms={cms} navItems={navItems} blogPosts={blogPosts} />
          )}
        </div>
      </main>
    </div>
  );
}
