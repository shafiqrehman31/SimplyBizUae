import { useState, type FormEvent } from 'react';
import { addDoc, collection, doc, updateDoc } from 'firebase/firestore';
import { CheckCircle2, Minus, Plus } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import type { AlertRecord, InventoryItem } from '../../types';

interface InventoryAlertsTabProps {
  inventory: InventoryItem[];
  alerts: AlertRecord[];
}

export function InventoryAlertsTab({ inventory, alerts }: InventoryAlertsTabProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<InventoryItem['category']>('license');
  const [jurisdiction, setJurisdiction] = useState('Free Zone');
  const [available, setAvailable] = useState(10);
  const [lowThreshold, setLowThreshold] = useState(4);
  const [alertChannel, setAlertChannel] = useState('info@simply-biz.com');
  const [adding, setAdding] = useState(false);

  const adjustStock = async (item: InventoryItem, delta: number) => {
    const next = Math.max(0, item.available + delta);
    try {
      await updateDoc(doc(db, 'inventory', item.id), {
        available: next,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `inventory/${item.id}`);
    }
  };

  const updateField = async (item: InventoryItem, patch: Partial<InventoryItem>) => {
    try {
      await updateDoc(doc(db, 'inventory', item.id), {
        ...patch,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `inventory/${item.id}`);
    }
  };

  const handleAddPool = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    setAdding(true);
    try {
      await addDoc(collection(db, 'inventory'), {
        name: name.trim().slice(0, 120),
        category,
        jurisdiction: jurisdiction.slice(0, 80),
        available: Math.max(0, Number(available) || 0),
        total: Math.max(0, Number(available) || 0),
        lowThreshold: Math.max(0, Number(lowThreshold) || 0),
        alertChannel: alertChannel.trim().slice(0, 160),
        enabled: true,
        updatedAt: new Date().toISOString(),
      });
      setName('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'inventory');
    } finally {
      setAdding(false);
    }
  };

  const acknowledgeAlert = async (alertId: string) => {
    try {
      await updateDoc(doc(db, 'alerts', alertId), { acknowledged: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `alerts/${alertId}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Pools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {inventory.map((item) => {
          const isLow = item.available <= item.lowThreshold;
          return (
            <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500">{item.category} · {item.jurisdiction}</p>
                  <h4 className="text-sm font-bold text-[#007D9E] mt-0.5">{item.name}</h4>
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={item.enabled}
                    onChange={(e) => updateField(item, { enabled: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  <span>Enabled</span>
                </label>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div>
                  <span className="text-xs text-slate-500 block">Available Slots</span>
                  <span className={`text-2xl font-extrabold tabular-nums ${isLow ? 'text-red-600' : 'text-[#007D9E]'}`}>
                    {item.available}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustStock(item, -1)}
                    aria-label={`Decrease stock for ${item.name}`}
                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustStock(item, 1)}
                    aria-label={`Increase stock for ${item.name}`}
                    className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-slate-500 block mb-1">Low Threshold</label>
                  <input
                    type="number"
                    min={0}
                    defaultValue={item.lowThreshold}
                    onBlur={(e) => updateField(item, { lowThreshold: Math.max(0, Number(e.target.value) || 0) })}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-slate-500 block mb-1">Alert Channel</label>
                  <input
                    type="text"
                    defaultValue={item.alertChannel}
                    onBlur={(e) => updateField(item, { alertChannel: e.target.value.slice(0, 160) })}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add New Pool Form */}
      <form onSubmit={handleAddPool} className="bg-white rounded-xl border border-slate-200 p-6">
        <h3 className="text-sm font-bold text-[#007D9E] mb-4">Add New Quota Pool</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Pool name *"
            required
            className="lg:col-span-2 rounded-lg border border-slate-200 px-3 py-2 text-xs"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as InventoryItem['category'])}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
          >
            <option value="license">license</option>
            <option value="visa">visa</option>
            <option value="banking">banking</option>
            <option value="medical">medical</option>
          </select>
          <input
            type="text"
            value={jurisdiction}
            onChange={(e) => setJurisdiction(e.target.value)}
            placeholder="Jurisdiction"
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
          />
          <input
            type="number"
            min={0}
            value={available}
            onChange={(e) => setAvailable(Number(e.target.value))}
            placeholder="Available"
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs tabular-nums"
          />
          <button
            type="submit"
            disabled={adding}
            className="rounded-lg bg-[#007D9E] hover:bg-[#006580] text-white text-xs font-semibold px-4 py-2 cursor-pointer disabled:opacity-60"
          >
            {adding ? 'Adding...' : 'Add Pool'}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 max-w-md">
          <input
            type="number"
            min={0}
            value={lowThreshold}
            onChange={(e) => setLowThreshold(Number(e.target.value))}
            placeholder="Low threshold"
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs tabular-nums"
          />
          <input
            type="text"
            value={alertChannel}
            onChange={(e) => setAlertChannel(e.target.value)}
            placeholder="Alert email / channel"
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
          />
        </div>
      </form>

      {/* Low Inventory Alerts */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-[#007D9E]">Triggered Low-Inventory Alerts ({alerts.length})</h3>
        </div>
        {alerts.length === 0 ? (
          <p className="p-6 text-xs text-slate-500">No low-inventory alerts triggered.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {alerts.map((al) => (
              <li key={al.id} className="px-6 py-3.5 flex items-center justify-between gap-4 text-xs">
                <div>
                  <p className="font-semibold text-[#007D9E]">{al.itemName}</p>
                  <p className="text-slate-500 tabular-nums">
                    Remaining: {al.remaining} (Threshold: {al.threshold}) · Channel: {al.channel}
                  </p>
                </div>
                {al.acknowledged ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Acknowledged</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => acknowledgeAlert(al.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#F9602C] hover:bg-[#DF4D1B] text-white font-semibold cursor-pointer"
                  >
                    Acknowledge
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
