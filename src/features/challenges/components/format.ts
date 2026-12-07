import { daysUntil, formatDate } from '@/ui/format';
import { CHALLENGE_STATUS_LABELS, type Challenge } from '@/features/challenges/model';

/** A CSS `url()` for an image URL, quoted so the URL cannot end the value or add declarations. */
export function cssUrl(url: string): string {
  return `url(${JSON.stringify(url)})`;
}

export function formatWindow(c: Pick<Challenge, 'startDate' | 'endDate'>): string {
  return `${formatDate(c.startDate)} – ${formatDate(c.endDate)}`;
}

/** "Starts in 3 days", "5 days left", "Ends today", or the status for drafts/ended/cancelled. */
export function timeLabel(c: Pick<Challenge, 'status' | 'startDate' | 'endDate'>): string {
  const plural = (n: number) => `${n} day${n === 1 ? '' : 's'}`;
  if (c.status === 'upcoming') return `Starts in ${plural(Math.max(1, daysUntil(c.startDate)))}`;
  if (c.status === 'active') {
    const left = daysUntil(c.endDate);
    return left <= 0 ? 'Ends today' : `${plural(left)} left`;
  }
  return CHALLENGE_STATUS_LABELS[c.status].label;
}
