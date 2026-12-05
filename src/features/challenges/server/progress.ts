import 'server-only';
import type { ActivityType } from '@/features/activities/vocabulary';
import { POINTS_UNIT, progressFor } from '@/features/points/scoring';
import { getRateTables } from '@/features/points/server/rates';
import { rankParticipants } from '@/features/points/server/leaderboard';
import type { ChallengeProgress, ChallengeStanding } from '@/features/challenges/model';
import type { ChallengeRecord } from '@/features/challenges/server/repo';

// Progress is derived on every read, never stored: a participant's progress is the sum of
// `progressFor(challenge, activity, rates)` over their activities that pass `countingFilter`.
// A `points` challenge scores with its own rate overrides, then the global table, then the
// vocabulary defaults. Completed means progress >= target.

/** Which activities count towards a challenge: its type (null = any) dated within [start, end]. */
export function countingFilter(c: ChallengeRecord): {
  type: ActivityType | null;
  from: string;
  to: string;
} {
  return { type: c.activityType, from: c.startDate, to: c.endDate };
}

function completion(score: number, target: number): Omit<ChallengeProgress, 'value'> {
  if (target <= 0) return { percent: 0, completed: false };
  return { percent: Math.min(100, (score / target) * 100), completed: score >= target };
}

/** Ranks `userIds` (normally all participants) by progress, as seen by `viewerId`. */
export async function challengeStandings(
  viewerId: string,
  c: ChallengeRecord,
  userIds: string[],
): Promise<ChallengeStanding[]> {
  if (userIds.length === 0) return [];
  const rateTables = c.unit === POINTS_UNIT ? await getRateTables({ challengeId: c.id }) : [];
  const entries = await rankParticipants({
    viewerId,
    userIds,
    ...countingFilter(c),
    score: (activity) => progressFor(c, activity, rateTables),
  });
  return entries.map((e) => ({ ...e, ...completion(e.score, c.targetValue) }));
}

/** The viewer's progress, or null when they do not participate. */
export async function viewerProgress(
  viewerId: string,
  c: ChallengeRecord,
): Promise<ChallengeProgress | null> {
  if (!c.isParticipant) return null;
  const [mine] = await challengeStandings(viewerId, c, [viewerId]);
  return mine ? { value: mine.score, percent: mine.percent, completed: mine.completed } : null;
}
