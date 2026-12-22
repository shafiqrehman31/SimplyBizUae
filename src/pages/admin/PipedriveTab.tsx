import { useEffect, useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { RefreshCw } from 'lucide-react';
import { db } from '../../firebase';
import type { OrderRecord } from '../../types';

export function PipedriveTab({ orders }: { orders: OrderRecord[] }) {
  const [status, setStatus] = useState<{ configured: boolean; domain?: string } | null>(null);
  const [syncingAll, setSyncingAll] = useState(false);

  useEffect(() => {
    fetch('/api/pipedrive/status')
      .then((r) => r.json())
      .then((d) => setStatus(d as { configured: boolean; domain?: string }))
      .catch(() => setStatus({ configured: false }));
  }, []);

  const syncAllPending = async () => {
    setSyncingAll(true);
    const pending = orders.filter((o) => o.pipedriveSyncStatus !== 'synced');
    for (const ord of pending) {
      try {
        const resp = await fetch('/api/pipedrive/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...ord,
            phone: ord.whatsappNumber,
            dealValueAed: ord.estimatedTotalAed,
          }),
        });
        const json = (await resp.json()) as {
          pipedrive?: {
            status?: 'synced' | 'failed' | 'skipped';
            dealId?: string;
            personId?: string;
            error?: string;
          };
        };
        await updateDoc(doc(db, 'orders', ord.id), {
          pipedriveSyncStatus: json.pipedrive?.status || 'failed',
          pipedriveDealId: json.pipedrive?.dealId || '',
          pipedrivePersonId: json.pipedrive?.personId || '',
          pipedriveError: (json.pipedrive?.error || '').slice(0, 400),
          updatedAt: new Date().toISOString(),
        });
      } catch {
        // continue batch
      }
    }
    setSyncingAll(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-[#007D9E]">Pipedrive CRM Connection</h3>
          <p className="text-xs text-slate-600 mt-1">
            {status === null
              ? 'Checking server token configuration...'
              : status.configured
                ? `Connected via PIPEDRIVE_API_TOKEN${status.domain ? ` (${status.domain}.pipedrive.com)` : ''}.`
                : 'PIPEDRIVE_API_TOKEN is not configured on the server yet. Leads still forward to the Emirates Unified CRM webhook.'}
          </p>
        </div>
        <button
          type="button"
          onClick={syncAllPending}
          disabled={syncingAll}
          className="px-4 py-2.5 rounded-lg bg-[#007D9E] hover:bg-[#006580] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncingAll ? 'animate-spin' : ''}`} />
          <span>{syncingAll ? 'Syncing Pending...' : 'Sync All Pending Leads'}</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Ref Code</th>
                <th className="py-3 px-4 font-semibold">Founder</th>
                <th className="py-3 px-4 font-semibold">Sync Status</th>
                <th className="py-3 px-4 font-semibold">Deal ID</th>
                <th className="py-3 px-4 font-semibold">Person ID</th>
                <th className="py-3 px-4 font-semibold">Last Error</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((ord) => (
                <tr key={ord.id}>
                  <td className="py-3 px-4 font-bold text-[#007D9E] tabular-nums">{ord.trackingCode}</td>
                  <td className="py-3 px-4">{ord.fullName}</td>
                  <td className="py-3 px-4 font-semibold capitalize text-slate-700">{ord.pipedriveSyncStatus || 'pending'}</td>
                  <td className="py-3 px-4 tabular-nums text-slate-600">{ord.pipedriveDealId || '—'}</td>
                  <td className="py-3 px-4 tabular-nums text-slate-600">{ord.pipedrivePersonId || '—'}</td>
                  <td className="py-3 px-4 text-red-600 max-w-[260px] truncate">{ord.pipedriveError || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
