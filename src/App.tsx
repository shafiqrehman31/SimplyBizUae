import { useCallback, useEffect, useState } from 'react';
import { collection, doc, limit, onSnapshot, query, where } from 'firebase/firestore';
import { db, logFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_CMS_CONFIG,
  DEFAULT_INVENTORY,
  DEFAULT_NAV_ITEMS,
  LEGAL_DOCUMENTS,
} from './constants';
import type {
  BlogPost,
  CmsLandingConfig,
  InventoryItem,
  JurisdictionType,
  NavMenuItem,
  ThankYouSummary,
} from './types';
import { captureAndPersistAttribution } from './utils/tracking';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BlogArticleModal } from './components/BlogArticleModal';
import { ZoyaAdvisorWidget } from './components/ZoyaAdvisorWidget';
import { HomePage } from './pages/HomePage';
import { FreeZonesPage } from './pages/FreeZonesPage';
import { MainlandPage } from './pages/MainlandPage';
import { BankingPage } from './pages/BankingPage';
import { GuidesPage } from './pages/GuidesPage';
import { ContactPage } from './pages/ContactPage';
import { CustomCmsPage } from './pages/CustomCmsPage';
import { LegalPage } from './pages/LegalPage';
import { ThankYouPage } from './pages/ThankYouPage';
import { AdminConsole } from './pages/admin/AdminConsole';

const THANK_YOU_KEY = 'sbz_thank_you_summary';

function detectAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const sp = new URLSearchParams(window.location.search);
  return path === '/admin' || path.startsWith('/admin/') || hash === '#admin' || hash === '#/admin' || sp.get('view') === 'admin';
}

export default function App() {
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname || '/');
  const [isAdminRoute, setIsAdminRoute] = useState(() => detectAdminRoute());

  const [cms, setCms] = useState<CmsLandingConfig>(DEFAULT_CMS_CONFIG);
  const [navItems, setNavItems] = useState<NavMenuItem[]>(DEFAULT_NAV_ITEMS);
  const [inventory, setInventory] = useState<InventoryItem[]>(DEFAULT_INVENTORY);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(DEFAULT_BLOG_POSTS);

  const [calcJurisdiction, setCalcJurisdiction] = useState<JurisdictionType>('Free Zone');
  const [calcVisaCount, setCalcVisaCount] = useState<number>(0);
  const [activeArticle, setActiveArticle] = useState<BlogPost | null>(null);
  const [thankYouSummary, setThankYouSummary] = useState<ThankYouSummary | null>(() => {
    try {
      const raw = window.sessionStorage.getItem(THANK_YOU_KEY);
      return raw ? (JSON.parse(raw) as ThankYouSummary) : null;
    } catch {
      return null;
    }
  });

  // Attribution capture on initial load and navigation
  useEffect(() => {
    captureAndPersistAttribution();
  }, [currentPath]);

  // Listen to browser history & hash changes
  useEffect(() => {
    const syncRoute = () => {
      setCurrentPath(window.location.pathname || '/');
      setIsAdminRoute(detectAdminRoute());
      captureAndPersistAttribution();
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Real-time public Firestore listeners (non-PII collections only)
  useEffect(() => {
    const unsubCms = onSnapshot(
      doc(db, 'cmsLanding', 'main'),
      (snap) => {
        if (snap.exists()) {
          setCms((prev) => ({ ...prev, ...(snap.data() as Partial<CmsLandingConfig>) }));
        }
      },
      (err) => logFirestoreError(err, OperationType.GET, 'cmsLanding/main')
    );

    const unsubNav = onSnapshot(
      query(collection(db, 'navMenuItems'), limit(30)),
      (snap) => {
        if (!snap.empty) {
          setNavItems(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NavMenuItem, 'id'>) }))
          );
        }
      },
      (err) => logFirestoreError(err, OperationType.LIST, 'navMenuItems')
    );

    const unsubInv = onSnapshot(
      query(collection(db, 'inventory'), limit(40)),
      (snap) => {
        if (!snap.empty) {
          setInventory(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InventoryItem, 'id'>) }))
          );
        }
      },
      (err) => logFirestoreError(err, OperationType.LIST, 'inventory')
    );

    const unsubBlog = onSnapshot(
      query(collection(db, 'blogPosts'), where('status', '==', 'published'), limit(40)),
      (snap) => {
        if (!snap.empty) {
          setBlogPosts(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }))
          );
        }
      },
      (err) => logFirestoreError(err, OperationType.LIST, 'blogPosts')
    );

    return () => {
      unsubCms();
      unsubNav();
      unsubInv();
      unsubBlog();
    };
  }, []);

  // Sync dynamic favicon from CMS if uploaded
  useEffect(() => {
    if (!cms.faviconUrl) return;
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (link) link.href = cms.faviconUrl;
  }, [cms.faviconUrl]);

  const navigate = useCallback((path: string) => {
    const clean = path.startsWith('/') ? path : `/${path}`;
    if (clean === '/admin' || clean === '/#admin') {
      window.history.pushState({}, '', '/admin');
      setCurrentPath('/admin');
      setIsAdminRoute(true);
      window.scrollTo({ top: 0 });
      return;
    }
    window.history.pushState({}, '', clean);
    setCurrentPath(clean);
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const jumpSection = useCallback(
    (sectionId: string) => {
      const scrollToEl = () => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      if (currentPath !== '/' || isAdminRoute) {
        window.history.pushState({}, '', '/');
        setCurrentPath('/');
        setIsAdminRoute(false);
        setTimeout(scrollToEl, 120);
      } else {
        scrollToEl();
      }
    },
    [currentPath, isAdminRoute]
  );

  const handleSelectPackage = useCallback(
    (jurisdiction: JurisdictionType, visas: number) => {
      setCalcJurisdiction(jurisdiction);
      setCalcVisaCount(visas);
      jumpSection('calculator');
    },
    [jumpSection]
  );

  const handleLeadComplete = useCallback(
    (summary: ThankYouSummary) => {
      setThankYouSummary(summary);
      try {
        window.sessionStorage.setItem(THANK_YOU_KEY, JSON.stringify(summary));
      } catch {
        // ignore storage restrictions
      }
      navigate('/thank-you');
    },
    [navigate]
  );

  if (isAdminRoute) {
    return (
      <ErrorBoundary>
        <AdminConsole cms={cms} navItems={navItems} onExit={() => navigate('/')} />
      </ErrorBoundary>
    );
  }

  const legalKey = currentPath.replace(/^\//, '') as keyof typeof LEGAL_DOCUMENTS;
  const isLegalPage = Object.prototype.hasOwnProperty.call(LEGAL_DOCUMENTS, legalKey);
  const customPage = navItems.find(
    (n) => n.isCustomPage && n.visible && n.slug === currentPath
  );

  const renderMainContent = () => {
    if (isLegalPage) {
      return <LegalPage cms={cms} activeKey={legalKey} onNavigate={navigate} />;
    }
    if (customPage) {
      return <CustomCmsPage page={customPage} onNavigate={navigate} />;
    }
    switch (currentPath) {
      case '/free-zones':
        return <FreeZonesPage cms={cms} onSelectInCalculator={handleSelectPackage} />;
      case '/mainland':
        return (
          <MainlandPage
            cms={cms}
            onSelectInCalculator={handleSelectPackage}
            onNavigate={navigate}
          />
        );
      case '/banking':
        return <BankingPage onNavigate={navigate} />;
      case '/guides':
        return (
          <GuidesPage
            cms={cms}
            posts={blogPosts}
            onReadArticle={(p) => setActiveArticle(p)}
          />
        );
      case '/contact':
        return <ContactPage cms={cms} onComplete={handleLeadComplete} />;
      case '/thank-you':
        return <ThankYouPage cms={cms} summary={thankYouSummary} onNavigate={navigate} />;
      case '/':
      default:
        return (
          <HomePage
            cms={cms}
            inventory={inventory}
            blogPosts={blogPosts}
            calcJurisdiction={calcJurisdiction}
            calcVisaCount={calcVisaCount}
            onCalcJurisdictionChange={setCalcJurisdiction}
            onCalcVisaCountChange={setCalcVisaCount}
            onQuoteComplete={handleLeadComplete}
            onSelectPackage={handleSelectPackage}
            onReadArticle={(p) => setActiveArticle(p)}
            onNavigate={navigate}
            onJumpSection={jumpSection}
          />
        );
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FAFAFB] text-slate-900">
        <Header
          cms={cms}
          navItems={navItems}
          currentPath={currentPath}
          onNavigate={navigate}
        />
        <main className="flex-1">{renderMainContent()}</main>
        <Footer
          cms={cms}
          navItems={navItems}
          onNavigate={navigate}
          onJumpSection={jumpSection}
        />
        <BlogArticleModal
          post={activeArticle}
          onClose={() => setActiveArticle(null)}
          onRequestConsultation={() => navigate('/contact')}
        />
        <ZoyaAdvisorWidget cms={cms} />
      </div>
    </ErrorBoundary>
  );
}
