import { useMemo, useState } from 'react';
import { deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { Download, Eye, Mail, Search, Trash2, X } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import type { ContactInquiry, InquiryStatus } from '../../types';

const STATUSES: InquiryStatus[] = ['New', 'Proposal Sent', 'Contacted', 'Closed'];

export function InquiriesTab({ inquiries }: { inquiries: ContactInquiry[] }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [previewInquiry, setPreviewInquiry] = useState<ContactInquiry | null>(null);
  const [previewHtml, setPreviewHtml] = useState('');
  const [emailStatusMsg, setEmailStatusMsg] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return inquiries.filter((inq) => {
      if (statusFilter !== 'ALL' && inq.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          inq.fullName.toLowerCase().includes(q) ||
          inq.email.toLowerCase().includes(q) ||
          inq.leadRef.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [inquiries, statusFilter, search]);

  const handleStatusChange = async (inq: ContactInquiry, status: InquiryStatus) => {
    try {
      await updateDoc(doc(db, 'contactInquiries', inq.id), {
        status,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `contactInquiries/${inq.id}`);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'contactInquiries', id));
      setConfirmDeleteId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `contactInquiries/${id}`);
    }
  };

  const openProposalPreview = async (inq: ContactInquiry) => {
    setPreviewInquiry(inq);
    setEmailStatusMsg('');
    setPreviewHtml('');
    try {
      const resp = await fetch('/api/contact/send-proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: inq.fullName,
          email: inq.email,
          trackingCode: inq.leadRef,
          jurisdiction: inq.jurisdiction,
          packageName: inq.serviceInterest,
          estimatedTotalAed: inq.estimatedTotalAed || 5999,
          includePreview: true,
          previewOnly: true,
          isManualProposal: true,
        }),
      });
      const json = (await resp.json()) as { previewHtml?: string };
      setPreviewHtml(json.previewHtml || '');
    } catch {
      setEmailStatusMsg('Unable to generate preview right now.');
    }
  };

  const handleSendProposal = async (inq: ContactInquiry) => {
    setBusyId(inq.id);
    setEmailStatusMsg('');
    try {
      const resp = await fetch('/api/contact/send-proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: inq.fullName,
          email: inq.email,
          trackingCode: inq.leadRef,
          jurisdiction: inq.jurisdiction,
          packageName: inq.serviceInterest,
          estimatedTotalAed: inq.estimatedTotalAed || 5999,
          isManualProposal: true,
        }),
      });
      const json = (await resp.json()) as { result?: { welcome?: { ok?: boolean; error?: string } } };
      if (json.result?.welcome?.ok) {
        await handleStatusChange(inq, 'Proposal Sent');
        setEmailStatusMsg('Branded proposal email sent successfully.');
      } else {
        setEmailStatusMsg(
          json.result?.welcome?.error || 'Email transport not configured in server environment.'
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDownloadEml = async (inq: ContactInquiry) => {
    const resp = await fetch('/api/contact/proposal-eml', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: inq.fullName,
        email: inq.email,
        trackingCode: inq.leadRef,
        jurisdiction: inq.jurisdiction,
        packageName: inq.serviceInterest,
        estimatedTotalAed: inq.estimatedTotalAed || 5999,
      }),
    });
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `simplybiz-proposal-${inq.leadRef}.eml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-base font-bold text-[#007D9E]">Contact Inquiries ({filtered.length})</h3>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, ref..."
              className="rounded-lg border border-slate-200 pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter inquiry status"
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
          >
            <option value="ALL">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-3 px-4 font-semibold">Ref</th>
              <th className="py-3 px-4 font-semibold">Contact</th>
              <th className="py-3 px-4 font-semibold">Interest &amp; Source</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Proposal &amp; Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">No inquiries found.</td>
              </tr>
            ) : (
              filtered.map((inq) => (
                <tr key={inq.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-bold text-[#007D9E] tabular-nums whitespace-nowrap">{inq.leadRef}</td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900">{inq.fullName}</p>
                    <p className="text-[11px] text-slate-500">{inq.email} · {inq.countryCode} {inq.phone}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-slate-800">{inq.serviceInterest}</p>
                    <p className="text-[11px] text-slate-500">{inq.jurisdiction} · {inq.source}</p>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={inq.status}
                      onChange={(e) => handleStatusChange(inq, e.target.value as InquiryStatus)}
                      aria-label={`Status for ${inq.leadRef}`}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openProposalPreview(inq)}
                        className="px-2.5 py-1 rounded border border-slate-200 hover:border-[#007D9E] text-[#007D9E] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadEml(inq)}
                        title="Download .eml draft"
                        aria-label={`Download .eml draft for ${inq.leadRef}`}
                        className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-[#007D9E] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      {confirmDeleteId === inq.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDelete(inq.id)}
                            className="px-2 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded border border-slate-200 text-slate-600 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(inq.id)}
                          aria-label={`Delete inquiry ${inq.leadRef}`}
                          className="p-1.5 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Sandboxed Branded HTML Proposal Preview Modal */}
      {previewInquiry && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-base font-bold text-[#007D9E]">Proposal Email Preview · {previewInquiry.leadRef}</h4>
                <p className="text-xs text-slate-500">To: {previewInquiry.email}</p>
              </div>
              <button type="button" onClick={() => setPreviewInquiry(null)} className="p-1 text-slate-500 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 bg-slate-100 p-4 overflow-hidden min-h-[420px]">
              {previewHtml ? (
                <iframe
                  title="Branded proposal email preview"
                  sandbox=""
                  srcDoc={previewHtml}
                  className="w-full h-[460px] rounded-lg border border-slate-200 bg-white"
                />
              ) : (
                <div className="h-[460px] flex items-center justify-center text-xs text-slate-500">
                  Loading HTML template...
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-600">{emailStatusMsg}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadEml(previewInquiry)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .eml</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSendProposal(previewInquiry)}
                  disabled={busyId === previewInquiry.id}
                  className="px-4 py-2 rounded-lg bg-[#F9602C] hover:bg-[#DF4D1B] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{busyId === previewInquiry.id ? 'Sending...' : 'Send Proposal Email'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
