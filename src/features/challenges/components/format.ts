import { POINTS_UNIT } from '@/features/points/scoring';
import { daysUntil, formatDate, formatPoints, formatQuantity } from '@/ui/format';
import type { Challenge } from '@/features/challenges/model';

/** "12.5 km" or "340 pts". */
export function formatAmount(value: number, unit: string): string {
  return unit === POINTS_UNIT ? `${formatPoints(value)} pts` : formatQuantity(value, unit);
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
  return { draft: 'Draft', ended: 'Ended', cancelled: 'Cancelled' }[c.status];
}
