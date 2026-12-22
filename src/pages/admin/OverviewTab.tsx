import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ORDER_STAGES,
  type AlertRecord,
  type LeadEventRecord,
  type OrderRecord,
} from '../../types';
import { formatAed } from '../../utils/calculator';

interface OverviewTabProps {
  orders: OrderRecord[];
  alerts: AlertRecord[];
  leadEvents: LeadEventRecord[];
}

export function OverviewTab({ orders, alerts, leadEvents }: OverviewTabProps) {
  const totalPipelineAed = orders.reduce((acc, o) => acc + (Number(o.estimatedTotalAed) || 0), 0);
  const avgTicket = orders.length > 0 ? Math.round(totalPipelineAed / orders.length) : 0;
  const googleAdsCount = orders.filter((o) => o.sourceType === 'google_ads' || Boolean(o.gclid)).length;
  const adsShare = orders.length > 0 ? Math.round((googleAdsCount / orders.length) * 100) : 0;
  const syncedCount = orders.filter((o) => o.pipedriveSyncStatus === 'synced').length;
  const syncPct = orders.length > 0 ? Math.round((syncedCount / orders.length) * 100) : 0;
  const openAlerts = alerts.filter((a) => !a.acknowledged).length;

  const freeZoneRev = orders
    .filter((o) => o.jurisdiction === 'Free Zone')
    .reduce((acc, o) => acc + (Number(o.estimatedTotalAed) || 0), 0);
  const mainlandRev = orders
    .filter((o) => o.jurisdiction === 'Mainland')
    .reduce((acc, o) => acc + (Number(o.estimatedTotalAed) || 0), 0);

  const revenueChart = [
    { name: 'Free Zone', value: freeZoneRev, color: '#007D9E' },
    { name: 'Mainland (DET)', value: mainlandRev, color: '#F9602C' },
  ];

  const funnelData = ORDER_STAGES.map((stage) => ({
    stage: stage.replace('ID & Corporate Bank', 'ID & Bank'),
    count: orders.filter((o) => o.status === stage).length,
  }));

  const countryCounts = new Map<string, number>();
  for (const o of orders) {
    const code = o.countryCode || '+971';
    countryCounts.set(code, (countryCounts.get(code) || 0) + 1);
  }
  const topCountries = Array.from(countryCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Total Pipeline Value</p>
          <p className="text-xl font-extrabold text-[#007D9E] mt-1 tabular-nums">{formatAed(totalPipelineAed)}</p>
          <p className="text-[11px] text-slate-500 mt-1 tabular-nums">Avg ticket: {formatAed(avgTicket)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Customer Orders &amp; Leads</p>
          <p className="text-xl font-extrabold text-[#007D9E] mt-1 tabular-nums">{orders.length}</p>
          <p className="text-[11px] text-slate-500 mt-1">All active &amp; locked files</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Google Ads Leads</p>
          <p className="text-xl font-extrabold text-[#F9602C] mt-1 tabular-nums">{googleAdsCount}</p>
          <p className="text-[11px] text-slate-500 mt-1 tabular-nums">{adsShare}% share · {leadEvents.length} key events</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Pipedrive CRM Sync</p>
          <p className="text-xl font-extrabold text-[#007D9E] mt-1 tabular-nums">{syncPct}%</p>
          <p className="text-[11px] text-slate-500 mt-1 tabular-nums">{syncedCount} of {orders.length} synced</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Low Inventory Alerts</p>
          <p className={`text-xl font-extrabold mt-1 tabular-nums ${openAlerts > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
            {openAlerts}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Unacknowledged pools</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="text-sm font-bold text-[#007D9E] mb-4">Revenue by Jurisdiction (AED)</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val: unknown) => formatAed(Number(val) || 0)} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {revenueChart.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="text-sm font-bold text-[#007D9E] mb-4">6-Stage Pipeline Funnel</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="stage" width={105} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#007D9E" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="text-sm font-bold text-[#007D9E] mb-4">Founder Traffic by Country Code</h3>
          {topCountries.length === 0 ? (
            <p className="text-xs text-slate-500">No orders recorded yet.</p>
          ) : (
            <ul className="space-y-3">
              {topCountries.map(([code, count]) => {
                const pct = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
                return (
                  <li key={code} className="space-y-1">
                    <div className="flex justify-between text-xs tabular-nums">
                      <span className="font-semibold text-slate-800">{code}</span>
                      <span className="text-slate-500">{count} ({pct}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-[#F9602C] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Live Key Events & Attribution Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#007D9E]">
            Backend Key Events &amp; Google Ads Attribution (Latest 100)
          </h3>
          <span className="text-xs text-slate-500 tabular-nums">{leadEvents.length} events</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Event</th>
                <th className="py-3 px-4 font-semibold">Form Source</th>
                <th className="py-3 px-4 font-semibold">Ref Code</th>
                <th className="py-3 px-4 font-semibold">Channel</th>
                <th className="py-3 px-4 font-semibold">GCLID / Campaign</th>
                <th className="py-3 px-4 font-semibold text-right">Value (AED)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leadEvents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No conversion key events recorded yet.
                  </td>
                </tr>
              ) : (
                leadEvents.slice(0, 100).map((evt) => (
                  <tr key={evt.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-[#007D9E]">{evt.eventType}</td>
                    <td className="py-3 px-4 text-slate-700">{evt.formName}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800 tabular-nums">{evt.trackingCode || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{evt.leadChannel || evt.sourceType}</td>
                    <td className="py-3 px-4 text-slate-500 truncate max-w-[200px]">
                      {evt.gclid || evt.utm_campaign || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#F9602C] tabular-nums">
                      {formatAed(Number(evt.dealValueAed) || 0)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
