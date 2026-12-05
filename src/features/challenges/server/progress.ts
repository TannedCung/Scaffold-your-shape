import 'server-only';
import { POINTS_UNIT, progressFor } from '@/features/points/scoring';
import { getRateTables } from '@/features/points/server/rates';
import { rankParticipants } from '@/features/points/server/leaderboard';
import type { ChallengeProgress, ChallengeStanding } from '@/features/challenges/model';
import type { ChallengeRecord } from '@/features/challenges/server/repo';

// Progress is derived on every read, never stored: a participant's progress is the sum of
// `progressFor(challenge, activity, rates)` over their activities dated within
// [startDate, endDate] (inclusive). `progressFor` skips other activity types and converts the
// value to the challenge unit; a `points` challenge scores with its own rate overrides, then the
// global table, then the vocabulary defaults. Completed means progress >= target.

function completion(score: number, target: number): Omit<ChallengeProgress, 'value'> {
  if (target <= 0) return { percent: 0, completed: false };
  return { percent: Math.min(100, (score / target) * 100), completed: score >= target };
}

/** Ranks `userIds` (normally all participants) by progress. */
export async function challengeStandings(
  c: ChallengeRecord,
  userIds: string[],
): Promise<ChallengeStanding[]> {
  if (userIds.length === 0) return [];
  const rateTables = c.unit === POINTS_UNIT ? await getRateTables({ challengeId: c.id }) : [];
  const target = { activityType: c.activityType, unit: c.unit };
  const entries = await rankParticipants({
    userIds,
    from: c.startDate,
    to: c.endDate,
    rateTables,
    score: (activity) => progressFor(target, activity, rateTables),
  });
  return entries.map((e) => ({ ...e, ...completion(e.score, c.targetValue) }));
}

export function progressOf(standing: ChallengeStanding | undefined): ChallengeProgress | null {
  return standing
    ? { value: standing.score, percent: standing.percent, completed: standing.completed }
    : null;
}

/** The viewer's progress, or null when they do not participate. */
export async function viewerProgress(
  viewerId: string,
  c: ChallengeRecord,
): Promise<ChallengeProgress | null> {
  if (!c.isParticipant) return null;
  const [mine] = await challengeStandings(c, [viewerId]);
  return progressOf(mine);
}
