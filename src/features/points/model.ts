import { z } from 'zod';
import { parseUnit } from '@/lib/units';
import { ActivityTypeSchema } from '@/features/activities/vocabulary';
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

/** What owns a rate table that overrides the defaults. */
export type RateScope = 'club' | 'challenge';

/** Response of GET/PUT /api/{clubs,challenges}/[id]/point-rates. */
export interface PointRateSettings {
  /** The scope's own rates (empty when it uses the defaults). */
  overrides: PointRate[];
  /** What applies without an override: the global table over the built-in rates. */
  defaults: PointRate[];
  canEdit: boolean;
}

const PointRateInput = z.object({
  activityType: ActivityTypeSchema,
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
