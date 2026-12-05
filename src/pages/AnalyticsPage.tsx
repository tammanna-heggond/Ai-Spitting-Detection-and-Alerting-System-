import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useDetections } from '../context/DetectionContext';
import { exportEventsToCsv } from '../utils/formatters';

type AnalyticsRange = 7 | 14;

export function AnalyticsPage() {
  const { events, cameras, connectionMode } = useDetections();
  const [rangeDays, setRangeDays] = useState<AnalyticsRange>(14);

  const scopedEvents = useMemo(() => {
    const cutoff = Date.now() - rangeDays * 24 * 60 * 60 * 1000;
    return events.filter((e) => new Date(e.timestamp).getTime() >= cutoff);
  }, [events, rangeDays]);

  // 1. Trend over time
  const trendData = useMemo(() => {
    const days: {
      key: string;
      date: string;
      total: number;
      confirmed: number;
      dismissed: number;
    }[] = [];
    const now = new Date();
    for (let i = rangeDays - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      days.push({ key, date, total: 0, confirmed: 0, dismissed: 0 });
    }
    const map = new Map(days.map((item, idx) => [item.key, idx]));
    for (const ev of scopedEvents) {
      const key = new Date(ev.timestamp).toISOString().split('T')[0];
      const idx = map.get(key);
      if (idx !== undefined) {
        days[idx].total += 1;
        if (ev.status === 'confirmed') days[idx].confirmed += 1;
        if (ev.status === 'dismissed') days[idx].dismissed += 1;
      }
    }
    return days;
  }, [scopedEvents, rangeDays]);

  // 2. Day-of-week distribution (weekly statistics)
  const weekdayStats = useMemo(() => {
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const buckets = names.map((day) => ({ day, confirmed: 0, pending: 0, total: 0 }));
    for (const ev of scopedEvents) {
      const idx = new Date(ev.timestamp).getDay();
      buckets[idx].total += 1;
      if (ev.status === 'confirmed') buckets[idx].confirmed += 1;
      if (ev.status === 'pending') buckets[idx].pending += 1;
    }
    return buckets;
  }, [scopedEvents]);

  // 3. Location-wise comparison
  const locationComparison = useMemo(() => {
    const byCam = cameras.map((cam) => {
      const camEvents = scopedEvents.filter((e) => e.cameraId === cam.id);
      const confirmed = camEvents.filter((e) => e.status === 'confirmed').length;
      const pending = camEvents.filter((e) => e.status === 'pending').length;
      const dismissed = camEvents.filter((e) => e.status === 'dismissed').length;
      const avgConf =
        camEvents.length > 0
          ? camEvents.reduce((acc, item) => acc + item.confidence, 0) / camEvents.length
          : 0;
      return {
        cameraId: cam.id,
        shortName: cam.name.length > 22 ? `${cam.name.slice(0, 22)}...` : cam.name,
        fullName: cam.location,
        zone: cam.zone,
        total: camEvents.length,
        confirmed,
        pending,
        dismissed,
        avgConfidence: avgConf,
      };
    });
    return byCam.sort((a, b) => b.total - a.total);
  }, [cameras, scopedEvents]);

  const summary = useMemo(() => {
    const total = scopedEvents.length;
    const confirmed = scopedEvents.filter((e) => e.status === 'confirmed').length;
    const avgDaily = total / rangeDays;
    const avgConf =
      total > 0 ? scopedEvents.reduce((acc, e) => acc + e.confidence, 0) / total : 0;
    return { total, confirmed, avgDaily, avgConf };
  }, [scopedEvents, rangeDays]);

  return (
    <AppShell
      title="Detection Analytics"
      subtitle="Analyze temporal trends, weekly distribution patterns, and high-frequency civic zones to guide public sanitation efforts."
      primaryAction={
        <button
          type="button"
          onClick={() => exportEventsToCsv(scopedEvents)}
          disabled={scopedEvents.length === 0}
          className="inline-flex items-center gap-2 rounded-lg border border-[#1F2E4A] bg-[#101829] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-[#162136] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Window CSV</span>
        </button>
      }
    >
      <div className="space-y-6">
        {/* Timeframe Selector & Data Mode Context */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A263D] pb-4">
          <div className="text-xs text-slate-400">
            Data Source:{' '}
            <span className="text-slate-200 font-medium">
              {connectionMode === 'connected'
                ? 'Live AI Backend Records'
                : 'Demo Mode (Local Browser Storage)'}
            </span>
          </div>

          <div className="inline-flex items-center p-1 rounded-lg bg-[#0C1220] border border-[#1A263D] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setRangeDays(7)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                rangeDays === 7
                  ? 'bg-[#162136] text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => setRangeDays(14)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                rangeDays === 14
                  ? 'bg-[#162136] text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Last 14 Days
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5">
            <div className="text-xs text-slate-400">Events ({rangeDays}-Day Window)</div>
            <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-slate-100">
              {summary.total}
            </div>
          </div>
          <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5">
            <div className="text-xs text-slate-400">Confirmed Detections</div>
            <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-cyan-400">
              {summary.confirmed}
            </div>
          </div>
          <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5">
            <div className="text-xs text-slate-400">Daily Average</div>
            <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-slate-100">
              {summary.avgDaily.toFixed(1)} <span className="text-xs text-slate-400 font-sans">/ day</span>
            </div>
          </div>
          <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5">
            <div className="text-xs text-slate-400">Mean Confidence Score</div>
            <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-blue-400">
              {summary.avgConf.toFixed(1)}%
            </div>
          </div>
        </div>

        {/* Chart 1: Detection Trends Over Time */}
        <section className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-100">Detection Trends Over Time</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Daily trajectory of total alerts, confirmed spitting events, and dismissed false alarms
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#1A263D" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: '#1A263D' }}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A101D',
                    borderColor: '#1F2E4A',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#E2E8F0',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Line
                  type="monotone"
                  dataKey="total"
                  name="Total Flagged"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#3B82F6' }}
                />
                <Line
                  type="monotone"
                  dataKey="confirmed"
                  name="Confirmed"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#06B6D4' }}
                />
                <Line
                  type="monotone"
                  dataKey="dismissed"
                  name="Dismissed"
                  stroke="#64748B"
                  strokeWidth={1.75}
                  strokeDasharray="4 4"
                  dot={{ r: 2.5, fill: '#64748B' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Chart 2 & Chart 3 Side-by-Side */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Weekly Event Statistics */}
          <section className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-slate-100">
                Daily &amp; Weekly Event Statistics
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Distribution of confirmed and pending detections by day of the week
              </p>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekdayStats} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke="#1A263D" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="day"
                    stroke="#64748B"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: '#1A263D' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke="#64748B"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A101D',
                      borderColor: '#1F2E4A',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#E2E8F0',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar
                    dataKey="confirmed"
                    name="Confirmed"
                    stackId="a"
                    fill="#06B6D4"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="pending"
                    name="Pending Review"
                    stackId="a"
                    fill="#F59E0B"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Location-Wise Detection Comparison */}
          <section className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-slate-100">
                Location-Wise Detection Comparison
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Event volume per camera location to highlight recurring sanitation hotspots
              </p>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={locationComparison}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
                >
                  <CartesianGrid stroke="#1A263D" strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    stroke="#64748B"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: '#1A263D' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="shortName"
                    width={145}
                    stroke="#64748B"
                    tick={{ fill: '#CBD5E1', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A101D',
                      borderColor: '#1F2E4A',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#E2E8F0',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="confirmed" name="Confirmed" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="pending" name="Pending" fill="#EF4444" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        {/* Location Breakdown Table */}
        <section className="rounded-xl border border-[#1A263D] bg-[#0C1220] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#1A263D]">
            <h2 className="text-sm font-semibold text-slate-100">Zone Performance Breakdown</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1A263D] bg-[#0A101D] text-xs font-medium text-slate-400">
                  <th className="py-3 px-5">Camera &amp; Location</th>
                  <th className="py-3 px-4">Civic Zone</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Confirmed</th>
                  <th className="py-3 px-4 text-right">Pending</th>
                  <th className="py-3 px-5 text-right">Avg Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A263D] text-xs sm:text-sm">
                {locationComparison.map((loc) => (
                  <tr key={loc.cameraId} className="hover:bg-[#111A2D]/60">
                    <td className="py-3 px-5">
                      <span className="font-mono text-xs text-cyan-400 mr-2">{loc.cameraId}</span>
                      <span className="text-slate-100">{loc.fullName}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-400">{loc.zone}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-100">
                      {loc.total}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right text-cyan-400">
                      {loc.confirmed}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right text-amber-400">
                      {loc.pending}
                    </td>
                    <td className="py-3 px-5 font-mono tabular-nums text-right text-slate-300">
                      {loc.total > 0 ? `${loc.avgConfidence.toFixed(1)}%` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
