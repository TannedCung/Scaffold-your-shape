/** How activities turn into points and challenge progress. Pure: used by server queries and UI. */
import {
  ACTIVITY_TYPES,
  ANY_ACTIVITY_TYPE,
  normalizeActivity,
} from '@/features/activities/vocabulary';
import { convert, dimensionOf } from '@/lib/units';

export interface PointRate {
  activityType: string;
  unit: string;
  rate: number;
}

interface Measured {
  type: string;
  value: number;
  unit: string;
}

function rateFrom(
  table: PointRate[],
  type: string,
  unit: string,
): { rate: number; unit: string } | null {
  const dimension = dimensionOf(unit);
  const match = table.find((r) => r.activityType === type && dimensionOf(r.unit) === dimension);
  return match ? { rate: match.rate, unit: match.unit } : null;
}

/**
 * Points for one activity. Rate tables are tried in order (e.g. club overrides, then the global
 * table); the activity type's built-in rates are the last resort. A rate applies to any unit of the
 * same dimension, so 5000 m scores the same as 5 km.
 */
export function pointsFor(activity: Measured, rateTables: PointRate[][] = []): number {
  const { type, value, unit } = normalizeActivity(activity);
  const builtIn = Object.entries(ACTIVITY_TYPES[type].pointRates).map(([u, rate]) => ({
    activityType: type,
    unit: u,
    rate,
  }));
  for (const table of [...rateTables, builtIn]) {
    const found = rateFrom(table, type, unit);
    if (found) return (convert(value, unit, found.unit) ?? 0) * found.rate;
  }
  return 0;
}

export interface ChallengeTarget {
  activityType: string | null;
  unit: string;
}

/** Unit a challenge uses to count points instead of a measured quantity. */
export const POINTS_UNIT = 'points';

/** How much one activity counts towards a challenge (0 if it does not count). */
export function progressFor(
  challenge: ChallengeTarget,
  activity: Measured,
  rateTables: PointRate[][] = [],
): number {
  const normalized = normalizeActivity(activity);
  const wanted =
    challenge.activityType && challenge.activityType !== ANY_ACTIVITY_TYPE
      ? normalizeActivity({ type: challenge.activityType, value: 0, unit: '' }).type
      : null;
  if (wanted && wanted !== normalized.type) return 0;
  if (challenge.unit === POINTS_UNIT) return pointsFor(normalized, rateTables);
  return convert(normalized.value, normalized.unit, challenge.unit) ?? 0;
}
