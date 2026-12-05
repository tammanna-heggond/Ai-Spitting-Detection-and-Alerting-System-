import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  AlertTriangle,
  BellOff,
  Check,
  CheckCircle2,
  Filter,
  Info,
  RefreshCw,
  Search,
  Video,
  XCircle,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useDetections } from '../context/DetectionContext';
import { AlertSeverity } from '../types/detection';
import { formatDateTime, formatRelativeTime } from '../utils/formatters';

type DateFilter = 'all' | 'today' | '7d' | '14d';
type StatusFilter = 'all' | 'unacknowledged' | 'acknowledged' | 'pending' | 'confirmed' | 'dismissed';

export function AlertsPage() {
  const {
    events,
    cameras,
    isLoadingData,
    acknowledgeAlert,
    updateEventStatus,
    refreshData,
  } = useDetections();

  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [cameraFilter, setCameraFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<AlertSeverity | 'all'>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const filteredAlerts = useMemo(() => {
    const now = Date.now();
    return events.filter((ev) => {
      if (cameraFilter !== 'all' && ev.cameraId !== cameraFilter) return false;
      if (severityFilter !== 'all' && ev.severity !== severityFilter) return false;

      if (statusFilter === 'unacknowledged' && ev.acknowledged) return false;
      if (statusFilter === 'acknowledged' && !ev.acknowledged) return false;
      if (
        (statusFilter === 'pending' ||
          statusFilter === 'confirmed' ||
          statusFilter === 'dismissed') &&
        ev.status !== statusFilter
      ) {
        return false;
      }

      if (dateFilter !== 'all') {
        const eventMs = new Date(ev.timestamp).getTime();
        const ageHours = (now - eventMs) / (1000 * 60 * 60);
        if (dateFilter === 'today' && ageHours > 24) return false;
        if (dateFilter === '7d' && ageHours > 24 * 7) return false;
        if (dateFilter === '14d' && ageHours > 24 * 14) return false;
      }

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${ev.id} ${ev.cameraId} ${ev.cameraName} ${ev.location} ${ev.zone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [events, cameraFilter, severityFilter, statusFilter, dateFilter, search]);

  const unacknowledgedCount = useMemo(
    () => events.filter((e) => !e.acknowledged).length,
    [events]
  );

  const clearFilters = () => {
    setSearch('');
    setDateFilter('all');
    setStatusFilter('all');
    setCameraFilter('all');
    setSeverityFilter('all');
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    dateFilter !== 'all' ||
    statusFilter !== 'all' ||
    cameraFilter !== 'all' ||
    severityFilter !== 'all';

  return (
    <AppShell
      title="Detection Alerts"
      subtitle="Review suspected spitting alerts, filter by camera or timeframe, and acknowledge incidents with operator verification notes."
      primaryAction={
        <button
          type="button"
          onClick={refreshData}
          className="inline-flex items-center gap-2 rounded-lg border border-[#1F2E4A] bg-[#101829] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-[#162136] transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin' : ''}`} />
          <span>Refresh Queue</span>
        </button>
      }
    >
      <div className="space-y-6">
        {/* Summary Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1A263D] pb-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums">
            <span className="text-slate-200">{filteredAlerts.length} Matching Alerts</span>
            <span aria-hidden="true">·</span>
            <span className="text-red-400">{unacknowledgedCount} Unacknowledged</span>
            <span aria-hidden="true">·</span>
            <span>{events.length} Total Stored</span>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-blue-400 hover:text-blue-300 font-medium"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Filter Controls */}
        <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Event ID, camera, or location..."
              aria-label="Search alerts"
              className="w-full rounded-lg border border-[#1F2E4A] bg-[#070B14] pl-9 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as DateFilter)}
            className="rounded-lg border border-[#1F2E4A] bg-[#070B14] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Dates</option>
            <option value="today">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="14d">Last 14 Days</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="rounded-lg border border-[#1F2E4A] bg-[#070B14] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="unacknowledged">Unacknowledged</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="pending">Pending Review</option>
            <option value="confirmed">Confirmed</option>
            <option value="dismissed">Dismissed</option>
          </select>

          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Filter by camera"
              value={cameraFilter}
              onChange={(e) => setCameraFilter(e.target.value)}
              className="rounded-lg border border-[#1F2E4A] bg-[#070B14] px-2.5 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Cameras</option>
              {cameras.map((cam) => (
                <option key={cam.id} value={cam.id}>
                  {cam.id}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by severity"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as AlertSeverity | 'all')}
              className="rounded-lg border border-[#1F2E4A] bg-[#070B14] px-2.5 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Severity</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {/* Alert Cards List */}
        {isLoadingData ? (
          <div className="space-y-4">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-36 rounded-xl border border-[#1A263D] bg-[#0C1220] animate-pulse"
              />
            ))}
          </div>
        ) : filteredAlerts.length === 0 ? (
          <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-12 text-center space-y-3">
            <BellOff className="w-8 h-8 text-slate-500 mx-auto" />
            <div className="text-base font-medium text-slate-100">No matching alerts found</div>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Adjust your camera, date, or status filters to inspect other detection records.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAlerts.map((alert) => {
              const draftNote = noteDrafts[alert.id] ?? alert.reviewerNote ?? '';
              const SeverityIcon =
                alert.severity === 'high'
                  ? AlertOctagon
                  : alert.severity === 'medium'
                    ? AlertTriangle
                    : Info;
              const severityTextClass =
                alert.severity === 'high'
                  ? 'text-red-400'
                  : alert.severity === 'medium'
                    ? 'text-amber-400'
                    : 'text-slate-300';

              return (
                <article
                  key={alert.id}
                  className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5 sm:p-6 space-y-4"
                >
                  {/* Card Top Header: Direct title + explicit severity text (zero pill sandwiches) */}
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                        <span className={`inline-flex items-center gap-1.5 font-semibold ${severityTextClass}`}>
                          <SeverityIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {alert.severity === 'high'
                              ? 'High Severity'
                              : alert.severity === 'medium'
                                ? 'Medium Severity'
                                : 'Low Severity'}
                          </span>
                        </span>
                        <span className="text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono text-slate-300">{alert.id}</span>
                        <span className="text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono text-slate-400 tabular-nums">
                          {formatDateTime(alert.timestamp)} ({formatRelativeTime(alert.timestamp)})
                        </span>
                        {alert.isDemoData && (
                          <>
                            <span className="text-slate-600" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-amber-400/90 font-medium">Demo Data</span>
                          </>
                        )}
                      </div>

                      <h2 className="text-base font-semibold text-slate-100">
                        Suspected Spitting Activity — {alert.location}
                      </h2>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                        <span>
                          Camera: <span className="font-mono text-cyan-400">{alert.cameraId}</span> (
                          {alert.cameraName})
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Zone: {alert.zone}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Confidence:{' '}
                          <span className="font-mono tabular-nums text-slate-100">
                            {alert.confidence.toFixed(1)}%
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Right status readout */}
                    <div className="flex flex-col sm:items-end gap-1 shrink-0 text-xs">
                      <span
                        className={`font-medium ${
                          alert.status === 'confirmed'
                            ? 'text-emerald-400'
                            : alert.status === 'pending'
                              ? 'text-amber-400'
                              : 'text-slate-400'
                        }`}
                      >
                        Status:{' '}
                        {alert.status === 'confirmed'
                          ? 'Confirmed'
                          : alert.status === 'pending'
                            ? 'Pending Review'
                            : 'Dismissed'}
                      </span>
                      <span className={alert.acknowledged ? 'text-cyan-400' : 'text-red-400'}>
                        {alert.acknowledged ? 'Acknowledged' : 'Awaiting Acknowledgement'}
                      </span>
                    </div>
                  </div>

                  {/* Operator Note + Action Controls */}
                  <div className="pt-4 border-t border-[#1A263D] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <input
                        type="text"
                        value={draftNote}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [alert.id]: e.target.value }))
                        }
                        placeholder="Add optional verification note (e.g., sanitation crew notified, false alarm)..."
                        aria-label={`Reviewer note for ${alert.id}`}
                        className="w-full rounded-lg border border-[#1F2E4A] bg-[#070B14] px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {!alert.acknowledged && (
                        <button
                          type="button"
                          onClick={() => acknowledgeAlert(alert.id, draftNote)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500 transition-colors whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Acknowledge Alert</span>
                        </button>
                      )}

                      {alert.status !== 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => updateEventStatus(alert.id, 'confirmed', draftNote)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Confirm</span>
                        </button>
                      )}

                      {alert.status !== 'dismissed' && (
                        <button
                          type="button"
                          onClick={() => updateEventStatus(alert.id, 'dismissed', draftNote)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2E4A] bg-[#101829] px-3 py-2 text-xs font-medium text-slate-300 hover:bg-[#162136] transition-colors whitespace-nowrap"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Dismiss</span>
                        </button>
                      )}

                      <Link
                        to="/monitor"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2E4A] px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-[#162136] transition-colors whitespace-nowrap"
                      >
                        <Video className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Inspect Feed</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
