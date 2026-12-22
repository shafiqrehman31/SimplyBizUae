import { useState, type ChangeEvent, type FormEvent } from 'react';
import { addDoc, collection, deleteDoc, doc, setDoc, updateDoc } from 'firebase/firestore';
import { Plus, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import type {
  BlogPost,
  CmsLandingConfig,
  FounderReview,
  NavMenuItem,
  TeamMember,
} from '../../types';

interface CmsBlogTabProps {
  cms: CmsLandingConfig;
  navItems: NavMenuItem[];
  blogPosts: BlogPost[];
}

function readCompressedImageDataUrl(file: File, maxDim = 600): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png', 0.85));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export function CmsBlogTab({ cms, navItems, blogPosts }: CmsBlogTabProps) {
  const [draft, setDraft] = useState<CmsLandingConfig>(cms);
  const [savingCms, setSavingCms] = useState(false);
  const [cmsSavedMsg, setCmsSavedMsg] = useState('');

  // New nav / custom page
  const [navLabel, setNavLabel] = useState('');
  const [navSlug, setNavSlug] = useState('');
  const [navIsCustom, setNavIsCustom] = useState(true);
  const [navTitle, setNavTitle] = useState('');
  const [navBody, setNavBody] = useState('');

  // New blog post
  const [postTitle, setPostTitle] = useState('');
  const [postCat, setPostCat] = useState('Jurisdiction Guide');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postStatus, setPostStatus] = useState<'draft' | 'published'>('published');

  const handleLogoUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    field: 'headerLogoUrl' | 'footerLogoUrl' | 'faviconUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readCompressedImageDataUrl(file, field === 'faviconUrl' ? 128 : 520);
      setDraft((prev) => ({ ...prev, [field]: dataUrl }));
    } catch {
      setCmsSavedMsg('Image upload failed. Please choose a valid PNG/JPG.');
    }
  };

  const handleSaveCms = async (e: FormEvent) => {
    e.preventDefault();
    setSavingCms(true);
    setCmsSavedMsg('');
    try {
      await setDoc(doc(db, 'cmsLanding', 'main'), draft, { merge: true });
      setCmsSavedMsg('CMS settings saved and published live.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'cmsLanding/main');
    } finally {
      setSavingCms(false);
    }
  };

  const addReview = () => {
    const next: FounderReview = {
      id: `rev-${Date.now()}`,
      name: 'New Founder',
      role: 'CEO',
      company: 'Dubai Venture FZ-LLC',
      rating: 5,
      quote: 'Fast and transparent UAE company setup experience.',
    };
    setDraft((prev) => ({ ...prev, reviews: [...prev.reviews, next] }));
  };

  const addTeamMember = () => {
    const next: TeamMember = {
      id: `tm-${Date.now()}`,
      name: 'New Advisor',
      role: 'Business Setup Consultant',
      specialty: 'UAE Free Zones & Visas',
    };
    setDraft((prev) => ({ ...prev, teamMembers: [...prev.teamMembers, next] }));
  };

  const handleAddNav = async (e: FormEvent) => {
    e.preventDefault();
    const cleanSlug = (navSlug.trim().startsWith('/') ? navSlug.trim() : `/${navSlug.trim()}`)
      .toLowerCase()
      .replace(/[^a-z0-9\-/]/g, '');
    if (!navLabel.trim() || !cleanSlug) return;
    try {
      await addDoc(collection(db, 'navMenuItems'), {
        label: navLabel.trim().slice(0, 40),
        slug: cleanSlug.slice(0, 80),
        order: navItems.length + 1,
        visible: true,
        isCustomPage: navIsCustom,
        pageTitle: (navTitle || navLabel).slice(0, 160),
        pageSubtitle: 'Published via Simply Biz Admin CMS',
        pageBody: navBody.slice(0, 12000),
        ctaLabel: 'Book Consultation',
        ctaHref: '/contact',
      });
      setNavLabel('');
      setNavSlug('');
      setNavTitle('');
      setNavBody('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'navMenuItems');
    }
  };

  const handleAddBlog = async (e: FormEvent) => {
    e.preventDefault();
    if (postTitle.trim().length < 3) return;
    try {
      await addDoc(collection(db, 'blogPosts'), {
        title: postTitle.trim().slice(0, 180),
        slug: postTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 120),
        category: postCat.slice(0, 60),
        excerpt: postExcerpt.trim().slice(0, 360) || postTitle.trim(),
        content: postContent.trim().slice(0, 20000) || postExcerpt.trim(),
        author: 'Simply Biz Advisory Desk',
        readTime: '4 min read',
        status: postStatus,
        publishedAt: new Date().toISOString().slice(0, 10),
      });
      setPostTitle('');
      setPostExcerpt('');
      setPostContent('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'blogPosts');
    }
  };

  return (
    <div className="space-y-8">
      {/* Main CMS Form */}
      <form onSubmit={handleSaveCms} className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h3 className="text-base font-bold text-[#007D9E]">Site Branding, Pricing &amp; Content</h3>
            <p className="text-xs text-slate-500">Changes update the live public website and calculator instantly.</p>
          </div>
          <button
            type="submit"
            disabled={savingCms}
            className="px-5 py-2.5 rounded-lg bg-[#F9602C] hover:bg-[#DF4D1B] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {savingCms ? 'Saving...' : 'Save CMS Changes'}
          </button>
        </div>

        {cmsSavedMsg && <p className="text-xs font-semibold text-emerald-700">{cmsSavedMsg}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Site Name</label>
            <input value={draft.siteName} onChange={(e) => setDraft({ ...draft, siteName: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Phone Display</label>
            <input value={draft.phoneDisplay} onChange={(e) => setDraft({ ...draft, phoneDisplay: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 tabular-nums" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">WhatsApp Digits</label>
            <input value={draft.whatsappNumber} onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2 tabular-nums" />
          </div>
          <div className="md:col-span-2">
            <label className="font-semibold text-slate-700 block mb-1">Hero Headline</label>
            <input value={draft.heroHeadline} onChange={(e) => setDraft({ ...draft, heroHeadline: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Promo Notice</label>
            <input value={draft.promoNotice} onChange={(e) => setDraft({ ...draft, promoNotice: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2" />
          </div>
          <div className="md:col-span-3">
            <label className="font-semibold text-slate-700 block mb-1">Hero Subheadline</label>
            <textarea rows={2} value={draft.heroSubheadline} onChange={(e) => setDraft({ ...draft, heroSubheadline: e.target.value })} className="w-full rounded-lg border border-slate-200 px-3 py-2" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">0-Visa Free Zone Price (AED)</label>
            <input type="number" value={draft.zeroVisaPriceAed} onChange={(e) => setDraft({ ...draft, zeroVisaPriceAed: Number(e.target.value) })} className="w-full rounded-lg border border-slate-200 px-3 py-2 tabular-nums" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">1-Visa Free Zone Price (AED)</label>
            <input type="number" value={draft.oneVisaPriceAed} onChange={(e) => setDraft({ ...draft, oneVisaPriceAed: Number(e.target.value) })} className="w-full rounded-lg border border-slate-200 px-3 py-2 tabular-nums" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Mainland DET Price (AED)</label>
            <input type="number" value={draft.mainlandPriceAed} onChange={(e) => setDraft({ ...draft, mainlandPriceAed: Number(e.target.value) })} className="w-full rounded-lg border border-slate-200 px-3 py-2 tabular-nums" />
          </div>
        </div>

        {/* Logo & Favicon Uploads */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Header Logo Upload</label>
            <input type="file" accept="image/*" onChange={(e) => handleLogoUpload(e, 'headerLogoUrl')} className="text-[11px]" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">White Footer Logo Upload</label>
            <input type="file" accept="image/*" onChange={(e) => handleLogoUpload(e, 'footerLogoUrl')} className="text-[11px]" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Favicon Upload</label>
            <input type="file" accept="image/*" onChange={(e) => handleLogoUpload(e, 'faviconUrl')} className="text-[11px]" />
          </div>
        </div>

        {/* Google Reviews & Credentials Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 text-xs">
          <div className="space-y-3">
            <label className="inline-flex items-center gap-2 font-bold text-[#007D9E] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.showGoogleReviews}
                onChange={(e) => setDraft({ ...draft, showGoogleReviews: e.target.checked })}
              />
              <span>Show Google Reviews Section</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" step="0.1" value={draft.googleRating} onChange={(e) => setDraft({ ...draft, googleRating: Number(e.target.value) })} placeholder="Rating" className="rounded-lg border border-slate-200 px-3 py-1.5 tabular-nums" />
              <input type="number" value={draft.googleReviewCount} onChange={(e) => setDraft({ ...draft, googleReviewCount: Number(e.target.value) })} placeholder="Count" className="rounded-lg border border-slate-200 px-3 py-1.5 tabular-nums" />
            </div>
            <button type="button" onClick={addReview} className="inline-flex items-center gap-1 text-[#F9602C] font-semibold cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Add Review Card
            </button>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {draft.reviews.map((rev, i) => (
                <div key={rev.id} className="p-2.5 rounded-lg border border-slate-200 space-y-1.5">
                  <div className="flex gap-2">
                    <input value={rev.name} onChange={(e) => { const next = [...draft.reviews]; next[i] = { ...rev, name: e.target.value }; setDraft({ ...draft, reviews: next }); }} className="flex-1 rounded border border-slate-200 px-2 py-1" />
                    <button type="button" onClick={() => setDraft({ ...draft, reviews: draft.reviews.filter((r) => r.id !== rev.id) })} className="text-red-500 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                  <input value={rev.quote} onChange={(e) => { const next = [...draft.reviews]; next[i] = { ...rev, quote: e.target.value }; setDraft({ ...draft, reviews: next }); }} className="w-full rounded border border-slate-200 px-2 py-1" />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="inline-flex items-center gap-2 font-bold text-[#007D9E] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.showCompanyCredentials}
                onChange={(e) => setDraft({ ...draft, showCompanyCredentials: e.target.checked })}
              />
              <span>Show About &amp; Advisory Team Section</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input value={draft.yearsInBusiness} onChange={(e) => setDraft({ ...draft, yearsInBusiness: e.target.value })} placeholder="Years in business" className="rounded-lg border border-slate-200 px-3 py-1.5" />
              <input value={draft.tradeLicense} onChange={(e) => setDraft({ ...draft, tradeLicense: e.target.value })} placeholder="Trade License" className="rounded-lg border border-slate-200 px-3 py-1.5" />
            </div>
            <button type="button" onClick={addTeamMember} className="inline-flex items-center gap-1 text-[#F9602C] font-semibold cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Add Team Member
            </button>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {draft.teamMembers.map((tm, i) => (
                <div key={tm.id} className="p-2.5 rounded-lg border border-slate-200 space-y-1.5">
                  <div className="flex gap-2">
                    <input value={tm.name} onChange={(e) => { const next = [...draft.teamMembers]; next[i] = { ...tm, name: e.target.value }; setDraft({ ...draft, teamMembers: next }); }} className="flex-1 rounded border border-slate-200 px-2 py-1" />
                    <button type="button" onClick={() => setDraft({ ...draft, teamMembers: draft.teamMembers.filter((m) => m.id !== tm.id) })} className="text-red-500 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                  <input value={tm.role} onChange={(e) => { const next = [...draft.teamMembers]; next[i] = { ...tm, role: e.target.value }; setDraft({ ...draft, teamMembers: next }); }} className="w-full rounded border border-slate-200 px-2 py-1" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </form>

      {/* Navigation & Custom Pages CRUD */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
        <h3 className="text-base font-bold text-[#007D9E]">Navigation Menu &amp; Custom Pages</h3>
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
          {navItems.sort((a, b) => a.order - b.order).map((item) => (
            <div key={item.id} className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-semibold text-[#007D9E]">{item.label} <span className="text-slate-400 font-normal">({item.slug})</span></p>
              </div>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.visible}
                    onChange={(e) => updateDoc(doc(db, 'navMenuItems', item.id), { visible: e.target.checked })}
                  />
                  <span>Visible</span>
                </label>
                <button
                  type="button"
                  onClick={() => deleteDoc(doc(db, 'navMenuItems', item.id))}
                  aria-label={`Delete nav item ${item.label}`}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddNav} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs pt-2">
          <input value={navLabel} onChange={(e) => setNavLabel(e.target.value)} placeholder="Menu Label *" required className="rounded-lg border border-slate-200 px-3 py-2" />
          <input value={navSlug} onChange={(e) => setNavSlug(e.target.value)} placeholder="/custom-slug *" required className="rounded-lg border border-slate-200 px-3 py-2" />
          <input value={navTitle} onChange={(e) => setNavTitle(e.target.value)} placeholder="Custom Page Title" className="rounded-lg border border-slate-200 px-3 py-2" />
          <label className="inline-flex items-center gap-2 px-2">
            <input type="checkbox" checked={navIsCustom} onChange={(e) => setNavIsCustom(e.target.checked)} />
            <span>Custom Page</span>
          </label>
          <textarea value={navBody} onChange={(e) => setNavBody(e.target.value)} rows={2} placeholder="Custom page body content..." className="md:col-span-3 rounded-lg border border-slate-200 px-3 py-2" />
          <button type="submit" className="rounded-lg bg-[#007D9E] text-white font-semibold px-4 py-2 cursor-pointer">
            Add Menu / Page
          </button>
        </form>
      </div>

      {/* Blog / Guides CRUD */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
        <h3 className="text-base font-bold text-[#007D9E]">Founder Guides / Blog ({blogPosts.length})</h3>
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
          {blogPosts.map((post) => (
            <div key={post.id} className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-[#007D9E] truncate">{post.title}</p>
                <p className="text-slate-500">{post.category} · {post.status} · {post.publishedAt}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    updateDoc(doc(db, 'blogPosts', post.id), {
                      status: post.status === 'published' ? 'draft' : 'published',
                    })
                  }
                  className="px-2.5 py-1 rounded border border-slate-200 font-semibold cursor-pointer"
                >
                  {post.status === 'published' ? 'Set Draft' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteDoc(doc(db, 'blogPosts', post.id))}
                  aria-label={`Delete guide ${post.title}`}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddBlog} className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2">
          <input value={postTitle} onChange={(e) => setPostTitle(e.target.value)} placeholder="Guide title *" required className="md:col-span-2 rounded-lg border border-slate-200 px-3 py-2" />
          <select value={postStatus} onChange={(e) => setPostStatus(e.target.value as 'draft' | 'published')} className="rounded-lg border border-slate-200 px-3 py-2">
            <option value="published">published</option>
            <option value="draft">draft</option>
          </select>
          <input value={postCat} onChange={(e) => setPostCat(e.target.value)} placeholder="Category" className="rounded-lg border border-slate-200 px-3 py-2" />
          <input value={postExcerpt} onChange={(e) => setPostExcerpt(e.target.value)} placeholder="Short excerpt" className="md:col-span-2 rounded-lg border border-slate-200 px-3 py-2" />
          <textarea value={postContent} onChange={(e) => setPostContent(e.target.value)} rows={3} placeholder="Full guide body content..." className="md:col-span-2 rounded-lg border border-slate-200 px-3 py-2" />
          <button type="submit" className="rounded-lg bg-[#F9602C] text-white font-semibold px-4 py-2 cursor-pointer">
            Create Guide
          </button>
        </form>
      </div>
    </div>
  );
}
