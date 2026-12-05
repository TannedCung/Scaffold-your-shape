import { z } from 'zod';
import { parseUnit, type Unit } from '@/lib/units';
import { ActivityTypeSchema } from '@/features/activities/vocabulary';
import { POINTS_UNIT, type PointRate } from '@/features/points/scoring';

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

/** What can own a rate table that overrides the defaults, with its API path segment. */
export const RATE_SCOPES = {
  club: { apiSegment: 'clubs' },
  challenge: { apiSegment: 'challenges' },
} as const;
export type RateScope = keyof typeof RATE_SCOPES;

/** One club's or challenge's rate table. */
export interface RateOwner {
  scope: RateScope;
  id: string;
}

/** Response of GET/PUT /api/{clubs,challenges}/[id]/point-rates. */
export interface PointRateSettings {
  /** The scope's own rates (empty when it uses the defaults). */
  overrides: PointRate[];
  /** What applies without an override: the global table over the built-in rates. */
  defaults: PointRate[];
  canEdit: boolean;
}

function toUnit(raw: string, ctx: z.RefinementCtx): Unit {
  const unit = parseUnit(raw);
  if (!unit) {
    ctx.addIssue({ code: 'custom', message: `Unknown unit ${raw}` });
    return z.NEVER;
  }
  return unit;
}

/** What a score is counted in: `points`, or any spelling of a measured unit ("km" → "kilometers"). */
export const ScoreUnitSchema = z
  .string()
  .trim()
  .min(1)
  .transform((raw, ctx): Unit | typeof POINTS_UNIT =>
    raw.toLowerCase() === POINTS_UNIT ? POINTS_UNIT : toUnit(raw, ctx),
  );

const PointRateInput = z.object({
  activityType: ActivityTypeSchema,
  unit: z.string().trim().min(1).transform(toUnit),
  rate: z.number().finite().min(0).max(100_000),
});

/** Body of a club/challenge "replace point rates" request. */
export const PointRatesInput = z.object({ rates: z.array(PointRateInput).max(500) });
export type PointRatesInput = z.infer<typeof PointRatesInput>;
