import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSearch,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useDetections } from '../context/DetectionContext';
import { DetectionEvent, DetectionStatus } from '../types/detection';
import {
  exportEventsToCsv,
  formatDateTime,
  formatShortDate,
  formatTime24,
} from '../utils/formatters';

type SortField = 'timestamp' | 'confidence' | 'id';
type SortOrder = 'asc' | 'desc';

const PAGE_SIZE = 10;

export function HistoryPage() {
  const { events, cameras, updateEventStatus, deleteEvent } = useDetections();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<DetectionStatus | 'all'>('all');
  const [cameraFilter, setCameraFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [page, setPage] = useState(1);
  const [selectedEvent, setSelectedEvent] = useState<DetectionEvent | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const filteredEvents = useMemo(() => {
    const filtered = events.filter((ev) => {
      if (statusFilter !== 'all' && ev.status !== statusFilter) return false;
      if (cameraFilter !== 'all' && ev.cameraId !== cameraFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${ev.id} ${ev.location} ${ev.cameraId} ${ev.zone} ${ev.status}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'timestamp') {
        cmp = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      } else if (sortField === 'confidence') {
        cmp = a.confidence - b.confidence;
      } else {
        cmp = a.id.localeCompare(b.id);
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [events, statusFilter, cameraFilter, search, sortField, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedEvents = filteredEvents.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const handleExportCsv = () => {
    if (filteredEvents.length === 0) return;
    exportEventsToCsv(filteredEvents);
    setExportNotice(`Exported ${filteredEvents.length} detection record(s) to CSV.`);
    window.setTimeout(() => setExportNotice(null), 4000);
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setCameraFilter('all');
    setPage(1);
  };

  return (
    <AppShell
      title="Detection History"
      subtitle="Searchable audit ledger of all recorded detection events with filtering, sorting, and CSV report generation."
      primaryAction={
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filteredEvents.length === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      }
    >
      <div className="space-y-5">
        {exportNotice && (
          <div
            role="status"
            className="rounded-lg border border-cyan-500/35 bg-cyan-950/30 px-4 py-3 text-xs text-cyan-200 flex items-center justify-between"
          >
            <span>{exportNotice}</span>
            <button
              type="button"
              onClick={() => setExportNotice(null)}
              className="text-cyan-300 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Filter Toolbar */}
        <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search Event ID, location, camera ID, or zone..."
              aria-label="Search detection history"
              className="w-full rounded-lg border border-[#1F2E4A] bg-[#070B14] pl-9 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter history by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as DetectionStatus | 'all');
                setPage(1);
              }}
              className="rounded-lg border border-[#1F2E4A] bg-[#070B14] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending Review</option>
              <option value="dismissed">Dismissed</option>
            </select>

            <select
              aria-label="Filter history by camera"
              value={cameraFilter}
              onChange={(e) => {
                setCameraFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-[#1F2E4A] bg-[#070B14] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Cameras</option>
              {cameras.map((cam) => (
                <option key={cam.id} value={cam.id}>
                  {cam.id} — {cam.name}
                </option>
              ))}
            </select>

            {(search || statusFilter !== 'all' || cameraFilter !== 'all') && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-[#1F2E4A] px-3 py-2 text-xs text-slate-300 hover:bg-[#162136] transition-colors whitespace-nowrap"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Table Container */}
        <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] overflow-hidden">
          {paginatedEvents.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <FileSearch className="w-8 h-8 text-slate-500 mx-auto" />
              <div className="text-sm font-medium text-slate-100">No history records match</div>
              <p className="text-xs text-slate-400">
                Try clearing your search query or status filters to view all logged detections.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
              >
                Show All Records
              </button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#1A263D] bg-[#0A101D] text-xs font-medium text-slate-400">
                      <th className="py-3 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleSort('id')}
                          className="inline-flex items-center gap-1 hover:text-slate-200"
                        >
                          <span>Event ID</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-3 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleSort('timestamp')}
                          className="inline-flex items-center gap-1 hover:text-slate-200"
                        >
                          <span>Date</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-3 px-4 whitespace-nowrap">Time</th>
                      <th className="py-3 px-4 whitespace-nowrap">Location</th>
                      <th className="py-3 px-4 whitespace-nowrap">Detection Status</th>
                      <th className="py-3 px-4 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() => toggleSort('confidence')}
                          className="inline-flex items-center gap-1 hover:text-slate-200 ml-auto"
                        >
                          <span>Confidence</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-3 px-4 whitespace-nowrap text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1A263D] text-sm">
                    {paginatedEvents.map((ev) => (
                      <tr
                        key={ev.id}
                        className={`hover:bg-[#111A2D]/70 transition-colors ${
                          selectedEvent?.id === ev.id ? 'bg-[#121D33]' : ''
                        }`}
                      >
                        <td className="py-3 px-4 font-mono text-xs text-slate-200 whitespace-nowrap">
                          {ev.id}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
                          {formatShortDate(ev.timestamp)}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                          {formatTime24(ev.timestamp)}
                        </td>
                        <td className="py-3 px-4 min-w-[200px]">
                          <div className="text-slate-100 text-xs sm:text-sm font-medium">
                            {ev.location}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {ev.cameraId} · {ev.isDemoData ? 'Demo Data' : 'Live AI'}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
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
                        <td className="py-3 px-4 font-mono text-xs tabular-nums text-right text-cyan-300 whitespace-nowrap">
                          {ev.confidence.toFixed(1)}%
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedEvent(ev)}
                            className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div className="px-4 py-3 border-t border-[#1A263D] bg-[#0A101D] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
                <span className="font-mono tabular-nums">
                  Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                  {Math.min(currentPage * PAGE_SIZE, filteredEvents.length)} of{' '}
                  {filteredEvents.length} records
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#1F2E4A] px-2.5 py-1.5 text-slate-300 hover:bg-[#162136] disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <span className="font-mono tabular-nums px-2 text-slate-200">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#1F2E4A] px-2.5 py-1.5 text-slate-300 hover:bg-[#162136] disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Selected Record Inspector Panel */}
        {selectedEvent && (
          <section className="rounded-xl border border-[#1F2E4A] bg-[#0C1220] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#1A263D] pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Record Details — <span className="font-mono text-cyan-400">{selectedEvent.id}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {formatDateTime(selectedEvent.timestamp)} · {selectedEvent.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg"
                aria-label="Close record details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <div className="text-slate-400">Camera ID</div>
                <div className="mt-1 font-mono text-slate-100">{selectedEvent.cameraId}</div>
              </div>
              <div>
                <div className="text-slate-400">Confidence Score</div>
                <div className="mt-1 font-mono tabular-nums text-cyan-300">
                  {selectedEvent.confidence.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-slate-400">Data Origin</div>
                <div className="mt-1 text-slate-100">
                  {selectedEvent.isDemoData ? 'Demo Dataset (Local)' : 'Live AI Backend'}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Acknowledgement</div>
                <div className="mt-1 text-slate-100">
                  {selectedEvent.acknowledged ? 'Acknowledged' : 'Pending'}
                </div>
              </div>
            </div>

            {selectedEvent.reviewerNote && (
              <div className="rounded-lg border border-[#1A263D] bg-[#070B14] p-3 text-xs text-slate-300">
                <span className="text-slate-400 block mb-1">Operator Note:</span>
                {selectedEvent.reviewerNote}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-2">
                {(['confirmed', 'pending', 'dismissed'] as DetectionStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      updateEventStatus(selectedEvent.id, st);
                      setSelectedEvent({ ...selectedEvent, status: st });
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors capitalize ${
                      selectedEvent.status === st
                        ? 'border-blue-500/50 bg-blue-600/20 text-blue-200'
                        : 'border-[#1F2E4A] bg-[#101829] text-slate-300 hover:bg-[#162136]'
                    }`}
                  >
                    Set {st}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  deleteEvent(selectedEvent.id);
                  setSelectedEvent(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-950/40 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Record</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
