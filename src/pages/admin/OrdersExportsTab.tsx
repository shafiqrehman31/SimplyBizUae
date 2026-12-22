import { useMemo, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { Download, FileEdit, RefreshCw, Search, Trash2, X } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import {
  ORDER_STAGES,
  type InventoryItem,
  type OrderRecord,
  type OrderStageStatus,
  type ReportExportRecord,
} from '../../types';
import { formatAed } from '../../utils/calculator';

interface OrdersExportsTabProps {
  orders: OrderRecord[];
  exportsList: ReportExportRecord[];
  inventory: InventoryItem[];
  adminEmail: string;
}

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function OrdersExportsTab({
  orders,
  exportsList,
  inventory,
  adminEmail,
}: OrdersExportsTabProps) {
  // Orders filter & pagination
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);
  const [notesOrder, setNotesOrder] = useState<OrderRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [syncingId, setSyncingId] = useState<string | null>(null);

  // Exports generator & pagination (6 per page)
  const [exportType, setExportType] = useState<ReportExportRecord['type']>('orders_csv');
  const [cadence, setCadence] = useState<ReportExportRecord['cadence']>('manual');
  const [exportPage, setExportPage] = useState(1);
  const [confirmDeleteExportId, setConfirmDeleteExportId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          o.fullName.toLowerCase().includes(q) ||
          o.trackingCode.toLowerCase().includes(q) ||
          o.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const totalOrderPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage = Math.min(page, totalOrderPages);
  const pagedOrders = filteredOrders.slice((safePage - 1) * pageSize, safePage * pageSize);

  const totalExportPages = Math.max(1, Math.ceil(exportsList.length / 6));
  const safeExportPage = Math.min(exportPage, totalExportPages);
  const pagedExports = exportsList.slice((safeExportPage - 1) * 6, safeExportPage * 6);

  const handleStageChange = async (order: OrderRecord, newStatus: OrderStageStatus) => {
    const stageIndex = ORDER_STAGES.indexOf(newStatus);
    const nowIso = new Date().toISOString();
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', order.id), {
        status: newStatus,
        updatedAt: nowIso,
      });
      batch.update(doc(db, 'orderStatus', order.trackingCode), {
        status: newStatus,
        stageIndex: Math.max(0, stageIndex),
        updatedAt: nowIso,
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const handleSaveNotes = async () => {
    if (!notesOrder) return;
    try {
      await updateDoc(doc(db, 'orders', notesOrder.id), {
        notes: notesDraft.slice(0, 1200),
        updatedAt: new Date().toISOString(),
      });
      setNotesOrder(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${notesOrder.id}`);
    }
  };

  const handleSyncPipedrive = async (order: OrderRecord) => {
    setSyncingId(order.id);
    try {
      const resp = await fetch('/api/pipedrive/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...order,
          phone: order.whatsappNumber,
          dealValueAed: order.estimatedTotalAed,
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
      const pd = json.pipedrive;
      await updateDoc(doc(db, 'orders', order.id), {
        pipedriveSyncStatus: pd?.status || 'failed',
        pipedriveDealId: pd?.dealId || '',
        pipedrivePersonId: pd?.personId || '',
        pipedriveError: (pd?.error || '').slice(0, 400),
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Row Pipedrive sync failed:', err);
    } finally {
      setSyncingId(null);
    }
  };

  const handleDeleteOrder = async (order: OrderRecord) => {
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'orders', order.id));
      if (order.trackingCode) {
        batch.delete(doc(db, 'orderStatus', order.trackingCode));
      }
      await batch.commit();
      setConfirmDeleteOrderId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `orders/${order.id}`);
    }
  };

  const handleGenerateExport = async () => {
    setGenerating(true);
    let recordCount = 0;
    let summary = '';

    if (exportType === 'orders_csv') {
      recordCount = orders.length;
      summary = `Exported ${orders.length} customer orders with attribution metadata.`;
      downloadCsv(`simplybiz-orders-${Date.now()}.csv`, [
        ['Tracking Code', 'Name', 'Email', 'Phone', 'Jurisdiction', 'Package', 'Visas', 'Total AED', 'Status', 'Source', 'Pipedrive'],
        ...orders.map((o) => [
          o.trackingCode,
          o.fullName,
          o.email,
          `${o.countryCode} ${o.whatsappNumber}`,
          o.jurisdiction,
          o.packageName,
          String(o.visaCount),
          String(o.estimatedTotalAed),
          o.status,
          o.sourceType,
          o.pipedriveSyncStatus || 'pending',
        ]),
      ]);
    } else if (exportType === 'analytics_summary') {
      const total = orders.reduce((a, o) => a + (Number(o.estimatedTotalAed) || 0), 0);
      recordCount = ORDER_STAGES.length;
      summary = `Pipeline summary (${formatAed(total)}) across ${orders.length} orders.`;
      downloadCsv(`simplybiz-analytics-${Date.now()}.csv`, [
        ['Stage', 'Order Count'],
        ...ORDER_STAGES.map((st) => [st, String(orders.filter((o) => o.status === st).length)]),
      ]);
    } else if (exportType === 'inventory_audit') {
      recordCount = inventory.length;
      summary = `Snapshot of ${inventory.length} active license/visa/banking pools.`;
      downloadCsv(`simplybiz-inventory-${Date.now()}.csv`, [
        ['Pool Name', 'Category', 'Available', 'Total', 'Low Threshold', 'Enabled'],
        ...inventory.map((i) => [
          i.name,
          i.category,
          String(i.available),
          String(i.total),
          String(i.lowThreshold),
          String(i.enabled),
        ]),
      ]);
    } else {
      recordCount = orders.length;
      summary = `Pipedrive CRM sync audit for ${orders.length} orders.`;
      downloadCsv(`simplybiz-pipedrive-log-${Date.now()}.csv`, [
        ['Tracking Code', 'Sync Status', 'Deal ID', 'Person ID', 'Error'],
        ...orders.map((o) => [
          o.trackingCode,
          o.pipedriveSyncStatus || 'pending',
          o.pipedriveDealId || '',
          o.pipedrivePersonId || '',
          o.pipedriveError || '',
        ]),
      ]);
    }

    try {
      await addDoc(collection(db, 'reportExports'), {
        type: exportType,
        cadence,
        recordCount,
        summary,
        createdBy: adminEmail,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'reportExports');
    } finally {
      setGenerating(false);
    }
  };

  const handleDeleteExport = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reportExports', id));
      setConfirmDeleteExportId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `reportExports/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Management Reporting & Automated Exports */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#007D9E]">Management Reporting &amp; Exports</h3>
            <p className="text-xs text-slate-500 mt-0.5">Generate instant CSV downloads and log audit snapshots.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={exportType}
              onChange={(e) => setExportType(e.target.value as ReportExportRecord['type'])}
              aria-label="Report export type"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
            >
              <option value="orders_csv">orders_csv</option>
              <option value="analytics_summary">analytics_summary</option>
              <option value="inventory_audit">inventory_audit</option>
              <option value="pipedrive_sync_log">pipedrive_sync_log</option>
            </select>
            <select
              value={cadence}
              onChange={(e) => setCadence(e.target.value as ReportExportRecord['cadence'])}
              aria-label="Export cadence"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
            >
              <option value="manual">manual</option>
              <option value="daily">daily</option>
              <option value="weekly">weekly</option>
            </select>
            <button
              type="button"
              onClick={handleGenerateExport}
              disabled={generating}
              className="px-4 py-2 rounded-lg bg-[#007D9E] hover:bg-[#006580] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{generating ? 'Generating...' : 'Generate & Download CSV'}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Report Type</th>
                <th className="py-2.5 px-3 font-semibold">Cadence</th>
                <th className="py-2.5 px-3 font-semibold">Records</th>
                <th className="py-2.5 px-3 font-semibold">Summary</th>
                <th className="py-2.5 px-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedExports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">No exports generated yet.</td>
                </tr>
              ) : (
                pagedExports.map((exp) => (
                  <tr key={exp.id}>
                    <td className="py-2.5 px-3 font-semibold text-[#007D9E]">{exp.type}</td>
                    <td className="py-2.5 px-3 text-slate-600">{exp.cadence}</td>
                    <td className="py-2.5 px-3 tabular-nums">{exp.recordCount}</td>
                    <td className="py-2.5 px-3 text-slate-600">{exp.summary}</td>
                    <td className="py-2.5 px-3 text-right">
                      {confirmDeleteExportId === exp.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteExport(exp.id)}
                            className="px-2 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteExportId(null)}
                            className="px-2 py-1 rounded border border-slate-200 text-slate-600 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteExportId(exp.id)}
                          aria-label={`Delete export ${exp.type}`}
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalExportPages > 1 && (
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="tabular-nums">Page {safeExportPage} of {totalExportPages}</span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={safeExportPage <= 1}
                onClick={() => setExportPage((p) => p - 1)}
                className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={safeExportPage >= totalExportPages}
                onClick={() => setExportPage((p) => p + 1)}
                className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Real-Time Customer Orders Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <h3 className="text-base font-bold text-[#007D9E]">Real-Time Customer Orders ({filteredOrders.length})</h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search name or code..."
                className="rounded-lg border border-slate-200 pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              aria-label="Filter order stage"
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
            >
              <option value="ALL">All Stages</option>
              {ORDER_STAGES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              aria-label="Rows per page"
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs tabular-nums"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Ref Code</th>
                <th className="py-3 px-4 font-semibold">Founder</th>
                <th className="py-3 px-4 font-semibold">Package</th>
                <th className="py-3 px-4 font-semibold text-right">Value</th>
                <th className="py-3 px-4 font-semibold">Stage (Syncs Tracker)</th>
                <th className="py-3 px-4 font-semibold">CRM</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">No orders found.</td>
                </tr>
              ) : (
                pagedOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-[#007D9E] tabular-nums whitespace-nowrap">{ord.trackingCode}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{ord.fullName}</p>
                      <p className="text-[11px] text-slate-500">{ord.email} · {ord.countryCode} {ord.whatsappNumber}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-slate-800">{ord.packageName}</p>
                      <p className="text-[11px] text-slate-500">{ord.jurisdiction} · {ord.visaCount} Visa</p>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-[#F9602C] tabular-nums whitespace-nowrap">
                      {formatAed(ord.estimatedTotalAed)}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={ord.status}
                        onChange={(e) => handleStageChange(ord, e.target.value as OrderStageStatus)}
                        aria-label={`Stage for ${ord.trackingCode}`}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#007D9E]"
                      >
                        {ORDER_STAGES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleSyncPipedrive(ord)}
                        disabled={syncingId === ord.id}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:border-[#007D9E] text-[11px] font-semibold text-[#007D9E] cursor-pointer whitespace-nowrap disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3 h-3 ${syncingId === ord.id ? 'animate-spin' : ''}`} />
                        <span>{ord.pipedriveSyncStatus === 'synced' ? 'Re-sync' : 'Sync Now'}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => { setNotesOrder(ord); setNotesDraft(ord.notes || ''); }}
                          aria-label={`Edit notes for ${ord.trackingCode}`}
                          className="p-1.5 rounded text-slate-500 hover:bg-slate-100 hover:text-[#007D9E] cursor-pointer"
                        >
                          <FileEdit className="w-3.5 h-3.5" />
                        </button>
                        {confirmDeleteOrderId === ord.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(ord)}
                              className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteOrderId(null)}
                              className="px-2 py-1 rounded border border-slate-200 text-[11px] text-slate-600 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteOrderId(ord.id)}
                            aria-label={`Delete order ${ord.trackingCode}`}
                            className="p-1.5 rounded text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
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

        <div className="px-5 py-3.5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="tabular-nums">Page {safePage} of {totalOrderPages} · {filteredOrders.length} orders</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalOrderPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Notes Modal */}
      {notesOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-[#007D9E]">Notes · {notesOrder.trackingCode}</h4>
              <button type="button" onClick={() => setNotesOrder(null)} className="p-1 text-slate-500 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={5}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              className="w-full rounded-lg border border-slate-200 p-3 text-sm"
              placeholder="Internal advisor notes (never shown on public tracker)..."
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNotesOrder(null)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={handleSaveNotes} className="px-4 py-2 rounded-lg bg-[#007D9E] text-white text-xs font-semibold cursor-pointer">
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
