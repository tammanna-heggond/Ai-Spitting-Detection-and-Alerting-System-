import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  RefreshCw,
  Server,
  ShieldAlert,
  Video,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { useDetections } from '../context/DetectionContext';
import { formatDateTime } from '../utils/formatters';

export function DashboardPage() {
  const {
    events,
    cameras,
    connectionMode,
    backendModelName,
    isLoadingData,
    dataError,
    setConfigModalOpen,
    updateEventStatus,
    resetDemoData,
  } = useDetections();

  const [chartWindowDays, setChartWindowDays] = useState<7 | 14>(7);

  const metrics = useMemo(() => {
    const total = events.length;
    const confirmed = events.filter((e) => e.status === 'confirmed').length;
    const pending = events.filter((e) => e.status === 'pending').length;
    const alertsGenerated = events.filter(
      (e) => e.severity === 'high' || e.severity === 'medium'
    ).length;
    const unacknowledged = events.filter((e) => !e.acknowledged).length;
    return { total, confirmed, pending, alertsGenerated, unacknowledged };
  }, [events]);

  const cameraSummary = useMemo(() => {
    const online = cameras.filter((c) => c.status === 'online').length;
    const standby = cameras.filter((c) => c.status === 'standby').length;
    const offline = cameras.filter((c) => c.status === 'offline').length;
    return { online, standby, offline };
  }, [cameras]);

  // Build daily activity series for the selected window
  const activitySeries = useMemo(() => {
    const days: { dateKey: string; label: string; total: number; confirmed: number; alerts: number }[] =
      [];
    const now = new Date();
    for (let i = chartWindowDays - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      days.push({ dateKey: key, label, total: 0, confirmed: 0, alerts: 0 });
    }

    const indexByDate = new Map(days.map((d, idx) => [d.dateKey, idx]));
    for (const ev of events) {
      const key = new Date(ev.timestamp).toISOString().split('T')[0];
      const idx = indexByDate.get(key);
      if (idx !== undefined) {
        days[idx].total += 1;
        if (ev.status === 'confirmed') days[idx].confirmed += 1;
        if (ev.severity === 'high' || ev.severity === 'medium') days[idx].alerts += 1;
      }
    }
    return days;
  }, [events, chartWindowDays]);

  const recentRecords = useMemo(() => events.slice(0, 6), [events]);

  return (
    <AppShell
      title="Monitoring Dashboard"
      subtitle="Overview of detection activity, operator review queues, and camera network readiness across monitored civic zones."
      primaryAction={
        <Link
          to="/monitor"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
        >
          <Video className="w-3.5 h-3.5" />
          <span>Open Live Monitor</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Error state alert if localStorage fails */}
        {dataError && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-950/30 p-4 flex items-center gap-3 text-sm text-red-200"
          >
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{dataError}</span>
          </div>
        )}

        {/* System Status & Camera Connection Status Strip */}
        <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <div className="flex items-center gap-2.5">
              {connectionMode === 'connected' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              <div>
                <span className="text-slate-400 text-xs block">System Status</span>
                <span className="font-medium text-slate-100">
                  {connectionMode === 'connected'
                    ? `Live AI Backend (${backendModelName ?? 'Connected'})`
                    : 'Demo Mode — Local Storage Dataset'}
                </span>
              </div>
            </div>

            <div className="hidden sm:block h-8 w-px bg-[#1A263D]" aria-hidden="true" />

            <div className="flex items-center gap-2.5">
              <Camera className="w-4 h-4 text-cyan-400 shrink-0" />
              <div>
                <span className="text-slate-400 text-xs block">Camera Network Status</span>
                <span className="font-mono text-xs sm:text-sm tabular-nums text-slate-100">
                  {cameraSummary.online} Online · {cameraSummary.standby} Standby ·{' '}
                  {cameraSummary.offline} Offline
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setConfigModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#1F2E4A] bg-[#101829] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-[#162136] transition-colors whitespace-nowrap"
            >
              <Server className="w-3.5 h-3.5 text-cyan-400" />
              <span>Backend Settings</span>
            </button>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-2 rounded-lg border border-[#1F2E4A] bg-[#101829] px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-[#162136] transition-colors whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin' : ''}`} />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>

        {/* 4 Primary KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" aria-label="Key metrics">
          <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5">
            <div className="text-xs font-medium text-slate-400">Total Detection Events</div>
            <div className="mt-2 text-3xl font-semibold font-mono tabular-nums text-slate-50">
              {metrics.total}
            </div>
            <div className="mt-2 text-xs text-slate-400">
              Across {cameras.length} configured camera feeds
            </div>
          </div>

          <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5">
            <div className="text-xs font-medium text-slate-400">Confirmed Detections</div>
            <div className="mt-2 text-3xl font-semibold font-mono tabular-nums text-cyan-400">
              {metrics.confirmed}
            </div>
            <div className="mt-2 text-xs text-slate-400 font-mono tabular-nums">
              {metrics.total > 0
                ? `${Math.round((metrics.confirmed / metrics.total) * 100)}% verification rate`
                : 'No records yet'}
            </div>
          </div>

          <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5">
            <div className="text-xs font-medium text-slate-400">Pending Reviews</div>
            <div className="mt-2 text-3xl font-semibold font-mono tabular-nums text-amber-400">
              {metrics.pending}
            </div>
            <div className="mt-2 text-xs text-slate-400">
              Awaiting operator confirmation or dismissal
            </div>
          </div>

          <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5">
            <div className="text-xs font-medium text-slate-400">Alerts Generated</div>
            <div className="mt-2 text-3xl font-semibold font-mono tabular-nums text-red-400">
              {metrics.alertsGenerated}
            </div>
            <div className="mt-2 text-xs text-slate-400 font-mono tabular-nums">
              {metrics.unacknowledged} unacknowledged active
            </div>
          </div>
        </section>

        {/* Chart + Camera Status Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Detection Activity Graph */}
          <section className="xl:col-span-8 rounded-xl border border-[#1A263D] bg-[#0C1220] p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-base font-semibold text-slate-100">Detection Activity Trend</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Daily comparison of total flagged events versus operator-confirmed detections
                </p>
              </div>
              <div className="inline-flex items-center p-1 rounded-lg bg-[#070B14] border border-[#1A263D] self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setChartWindowDays(7)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    chartWindowDays === 7
                      ? 'bg-[#162136] text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  7 Days
                </button>
                <button
                  type="button"
                  onClick={() => setChartWindowDays(14)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    chartWindowDays === 14
                      ? 'bg-[#162136] text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  14 Days
                </button>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activitySeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashTotalFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="dashConfirmedFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1A263D" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label"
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
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Total Events"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#dashTotalFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="confirmed"
                    name="Confirmed Detections"
                    stroke="#06B6D4"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#dashConfirmedFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Camera Connection Status List */}
          <section className="xl:col-span-4 rounded-xl border border-[#1A263D] bg-[#0C1220] p-5 sm:p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-100">Camera Feeds</h2>
                <p className="text-xs text-slate-400 mt-0.5">Connection status by public zone</p>
              </div>
              <Link
                to="/monitor"
                className="text-xs font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap"
              >
                Inspect All
              </Link>
            </div>

            <div className="divide-y divide-[#1A263D] flex-1">
              {cameras.map((cam) => (
                <div key={cam.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-100">
                      <span className="font-mono text-xs text-cyan-400 shrink-0">{cam.id}</span>
                      <span className="truncate">{cam.name}</span>
                    </div>
                    <div className="text-xs text-slate-400 truncate mt-0.5">
                      {cam.zone} · <span className="font-mono">{cam.resolution}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`text-xs font-medium ${
                        cam.status === 'online'
                          ? 'text-emerald-400'
                          : cam.status === 'standby'
                            ? 'text-amber-400'
                            : 'text-red-400'
                      }`}
                    >
                      {cam.status === 'online'
                        ? 'Online'
                        : cam.status === 'standby'
                          ? 'Standby'
                          : 'Offline'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Recent Detection Records */}
        <section className="rounded-xl border border-[#1A263D] bg-[#0C1220] overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-[#1A263D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-100">Recent Detection Records</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Latest logged events stored in {connectionMode === 'connected' ? 'backend database' : 'local demo storage'}
              </p>
            </div>
            <Link
              to="/history"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap"
            >
              <span>View Full History</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {isLoadingData ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((row) => (
                <div key={row} className="h-10 rounded bg-[#141E33] animate-pulse" />
              ))}
            </div>
          ) : recentRecords.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <Clock className="w-7 h-7 text-slate-500 mx-auto" />
              <div className="text-sm font-medium text-slate-200">No detection events logged</div>
              <p className="text-xs text-slate-400">
                Start a monitoring preview or reset demo data to populate sample records.
              </p>
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
              >
                Load Demo Dataset
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#1A263D] text-xs font-medium text-slate-400 bg-[#0A101D]">
                    <th className="py-3 px-5 whitespace-nowrap">Event ID</th>
                    <th className="py-3 px-4 whitespace-nowrap">Timestamp</th>
                    <th className="py-3 px-4 whitespace-nowrap">Camera &amp; Location</th>
                    <th className="py-3 px-4 whitespace-nowrap text-right">Confidence</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3 px-5 whitespace-nowrap text-right">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1A263D] text-sm">
                  {recentRecords.map((ev) => (
                    <tr key={ev.id} className="hover:bg-[#111A2D]/70 transition-colors">
                      <td className="py-3.5 px-5 font-mono text-xs text-slate-200 whitespace-nowrap">
                        {ev.id}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                        {formatDateTime(ev.timestamp)}
                      </td>
                      <td className="py-3.5 px-4 min-w-[200px]">
                        <div className="text-slate-100 text-sm font-medium truncate">
                          {ev.location}
                        </div>
                        <div className="text-xs text-slate-400 font-mono">
                          {ev.cameraId} · {ev.isDemoData ? 'Demo Data' : 'Live AI'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right text-cyan-300 whitespace-nowrap">
                        {ev.confidence.toFixed(1)}%
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-medium ${
                            ev.status === 'confirmed'
                              ? 'text-emerald-400'
                              : ev.status === 'pending'
                                ? 'text-amber-400'
                                : 'text-slate-400'
                          }`}
                        >
                          {ev.status === 'confirmed'
                            ? 'Confirmed'
                            : ev.status === 'pending'
                              ? 'Pending Review'
                              : 'Dismissed'}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {ev.status === 'pending' ? (
                          <div className="inline-flex items-center gap-3 text-xs">
                            <button
                              type="button"
                              onClick={() => updateEventStatus(ev.id, 'confirmed')}
                              className="font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => updateEventStatus(ev.id, 'dismissed')}
                              className="font-medium text-slate-400 hover:text-slate-200 transition-colors"
                            >
                              Dismiss
                            </button>
                          </div>
                        ) : (
                          <Link
                            to="/alerts"
                            className="text-xs font-medium text-blue-400 hover:text-blue-300"
                          >
                            Review
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
