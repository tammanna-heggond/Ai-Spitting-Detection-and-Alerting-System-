import { DetectionEvent } from '../types/detection';

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function formatTime24(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatDateTime(iso: string): string {
  return `${formatShortDate(iso)} · ${formatTime24(iso)}`;
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.max(0, Math.floor(diffMs / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function escapeCsvCell(value: string | number | boolean | undefined): string {
  const str = value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportEventsToCsv(events: DetectionEvent[]): void {
  const headers = [
    'Event ID',
    'Date',
    'Time',
    'Camera ID',
    'Camera Name',
    'Location',
    'Zone',
    'Status',
    'Severity',
    'Confidence (%)',
    'Acknowledged',
    'Mode',
    'Reviewer Note',
  ];

  const rows = events.map((event) => {
    const dt = new Date(event.timestamp);
    const dateStr = dt.toISOString().split('T')[0];
    const timeStr = formatTime24(event.timestamp);
    return [
      event.id,
      dateStr,
      timeStr,
      event.cameraId,
      event.cameraName,
      event.location,
      event.zone,
      event.status,
      event.severity,
      event.confidence.toFixed(1),
      event.acknowledged ? 'Yes' : 'No',
      event.isDemoData ? 'Demo Data' : 'Live AI Backend',
      event.reviewerNote ?? '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().split('T')[0];
  link.href = url;
  link.download = `hygienevision-detections-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
