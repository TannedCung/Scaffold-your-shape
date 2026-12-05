/** Display formatting shared by every screen. */
import { unitLabel } from '@/lib/units';

const LOCALE = 'en-US';
const numberFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });

export function formatNumber(value: number, maximumFractionDigits = 2): string {
  return maximumFractionDigits === 2
    ? numberFormat.format(value)
    : value.toLocaleString(LOCALE, { maximumFractionDigits });
}

/** "1 member", "3 members". */
export function formatCount(count: number, singular: string): string {
  return `${formatNumber(count)} ${count === 1 ? singular : `${singular}s`}`;
}

/** "12.5 km" — value with its unit's short label. */
export function formatQuantity(
  value: number | null | undefined,
  unit: string | null | undefined,
): string {
  if (value === null || value === undefined) return '—';
  return unit ? `${formatNumber(value)} ${unitLabel(unit)}` : formatNumber(value);
}

/** Distance in meters as "850 m" or "12.3 km". */
export function formatDistance(meters: number): string {
  return meters < 1000 ? `${Math.round(meters)} m` : `${formatNumber(meters / 1000, 1)} km`;
}

/** Duration in seconds as "45m" or "1h 05m". */
export function formatDuration(seconds: number): string {
  const totalMinutes = Math.round(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours ? `${hours}h ${String(minutes).padStart(2, '0')}m` : `${minutes}m`;
}

/** Speed in m/s as "12.3 km/h". */
export function formatSpeed(metersPerSecond: number): string {
  return `${formatNumber(metersPerSecond * 3.6, 1)} km/h`;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/** A date (or ISO timestamp) as a `datetime-local` input value, in the browser's time zone. */
export function toDateTimeInput(value: Date | string): string {
  const d = new Date(value);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** A `datetime-local` value as ISO; left as typed when it is not a date, so validation reports it. */
export function fromDateTimeInput(local: string): string {
  const date = new Date(local);
  return Number.isNaN(date.getTime()) ? local : date.toISOString();
}

export function formatDate(
  iso: string,
  options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' },
): string {
  return new Date(iso).toLocaleDateString(LOCALE, options);
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(LOCALE, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** "just now", "5m ago", "3h ago", "2d ago", or a date. */
export function formatRelative(iso: string): string {
  const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 7 * 86400) return `${Math.floor(seconds / 86400)}d ago`;
  return formatDate(iso);
}

/** Whole days from now until `iso` (negative when past). */
export function daysUntil(iso: string): number {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
}
