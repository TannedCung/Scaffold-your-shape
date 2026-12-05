/** Points API contract: rate tables and leaderboard entries shared by clubs and challenges. */
import { z } from 'zod';
import { parseUnit } from '@/lib/units';
import {
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LIST,
  type ActivityType,
} from '@/features/activities/vocabulary';
import type { PointRate } from '@/features/points/scoring';

export type { PointRate } from '@/features/points/scoring';

/** One ranked participant of a club or challenge leaderboard. */
export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  avatarUrl: string | null;
  /** Points, or progress in the challenge unit. */
  score: number;
  /** Activities that contributed a non-zero score. */
  activityCount: number;
  lastActivityAt: string | null;
}

/** One editable rate: points per `unit` of `activityType`. */
export const PointRateInput = z.object({
  activityType: z.enum(ACTIVITY_TYPE_LIST as [ActivityType, ...ActivityType[]]),
  unit: z.string().transform((u, ctx) => {
    const parsed = parseUnit(u);
    if (!parsed) ctx.addIssue({ code: 'custom', message: `Unknown unit ${u}` });
    return parsed ?? u;
  }),
  rate: z.number().finite().min(0).max(100_000),
});

/** Body of a club/challenge "replace point rates" request. */
export const PointRatesInput = z.object({ rates: z.array(PointRateInput).max(500) });
export type PointRatesInput = z.infer<typeof PointRatesInput>;

/** The vocabulary's built-in rates, used when no table overrides them. */
export const DEFAULT_POINT_RATES: PointRate[] = ACTIVITY_TYPE_LIST.flatMap((type) =>
  Object.entries(ACTIVITY_TYPES[type].pointRates).map(([unit, rate]) => ({
    activityType: type,
    unit,
    rate,
  })),
);

/** Built-in rates with `overrides` applied (same type and unit), plus any override-only rows. */
export function withDefaultRates(overrides: PointRate[]): PointRate[] {
  const key = (r: PointRate) => `${r.activityType}:${parseUnit(r.unit) ?? r.unit}`;
  const byKey = new Map(overrides.map((r) => [key(r), r]));
  const merged = DEFAULT_POINT_RATES.map((d) => byKey.get(key(d)) ?? d);
  const defaults = new Set(DEFAULT_POINT_RATES.map(key));
  return [...merged, ...overrides.filter((r) => !defaults.has(key(r)))];
}
