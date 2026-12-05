/** How activities turn into points and challenge progress. Pure: used by server queries and UI. */
import {
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LIST,
  normalizeActivity,
  type ActivityType,
} from '@/features/activities/vocabulary';
import { convert, dimensionOf, parseUnit } from '@/lib/units';
import { formatPoints, formatQuantity } from '@/ui/format';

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

function builtInRates(type: ActivityType): PointRate[] {
  return Object.entries(ACTIVITY_TYPES[type].pointRates).map(([unit, rate]) => ({
    activityType: type,
    unit,
    rate,
  }));
}

/** The vocabulary's default rates for every type: the last resort when no table has a rate. */
export const BUILT_IN_RATES: PointRate[] = ACTIVITY_TYPE_LIST.flatMap(builtInRates);

/** A rate applies to every unit of its dimension, so rates with the same key replace each other. */
export const rateKey = (r: PointRate) =>
  `${r.activityType}:${dimensionOf(r.unit) ?? parseUnit(r.unit) ?? r.unit}`;

/** `base` with each rate replaced by `over`'s rate of the same key, plus `over`'s other rates. */
export function layerRates(over: PointRate[], base: PointRate[]): PointRate[] {
  // First match wins, as in `pointsFor`.
  const byKey = new Map([...over].reverse().map((r) => [rateKey(r), r]));
  const baseKeys = new Set(base.map(rateKey));
  return [
    ...base.map((r) => byKey.get(rateKey(r)) ?? r),
    ...over.filter((r) => !baseKeys.has(rateKey(r))),
  ];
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
export function pointsFor(activity: Measured, rateTables: PointRate[][]): number {
  const { type, value, unit } = normalizeActivity(activity);
  for (const table of [...rateTables, builtInRates(type)]) {
    const found = rateFrom(table, type, unit);
    if (found) return (convert(value, unit, found.unit) ?? 0) * found.rate;
  }
  return 0;
}

/** Unit a challenge uses to count points instead of a measured quantity. */
export const POINTS_UNIT = 'points';

/** A score in `unit`: "120 pts" for points, otherwise the measured quantity ("5.2 km"). */
export function formatScore(value: number, unit: string): string {
  return unit === POINTS_UNIT ? `${formatPoints(value)} pts` : formatQuantity(value, unit);
}

/**
 * How much one activity adds to a challenge counted in `unit`. Which activities count at all
 * (type, date window) is the challenge's counting filter, applied when they are loaded.
 */
export function progressFor(
  challenge: { unit: string },
  activity: Measured,
  rateTables: PointRate[][],
): number {
  if (challenge.unit === POINTS_UNIT) return pointsFor(activity, rateTables);
  const { value, unit } = normalizeActivity(activity);
  return convert(value, unit, challenge.unit) ?? 0;
}
