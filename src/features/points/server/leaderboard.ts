import 'server-only';
import type { ActivityType } from '@/features/activities/vocabulary';
import type { ScoringActivity } from '@/features/activities/model';
import { queryScoringActivities } from '@/features/activities/server/repo';
import { getUserSummaries } from '@/features/profile/server/summary';
import type { LeaderboardEntry } from '@/features/points/model';

interface RankOptions {
  /** Everyone to rank (members/participants); users without activities rank with score 0. */
  userIds: string[];
  /** Inclusive window on the activity date (ISO). */
  from?: string | null;
  to?: string | null;
  /** Only count this activity type; null counts all. */
  type?: ActivityType | null;
  score: (activity: ScoringActivity) => number;
}

// Float sums drift (0.1 + 0.2 !== 0.3); rounding the drift off lets equal totals tie.
const settle = (n: number) => Math.round(n * 1e6) / 1e6;

/** Ranks users by the summed score of their activities. Ties share a rank (1, 1, 3), ordered by name. */
export async function rankParticipants({
  userIds,
  score,
  ...filter
}: RankOptions): Promise<LeaderboardEntry[]> {
  if (userIds.length === 0) return [];
  const [activities, users] = await Promise.all([
    queryScoringActivities({ ...filter, userIds }),
    getUserSummaries(userIds),
  ]);

  const totals = new Map(
    users.map((user) => [user.id, { user, score: 0, count: 0, last: null as string | null }]),
  );
  for (const a of activities) {
    const t = totals.get(a.userId);
    const s = score(a);
    if (!t || s <= 0) continue;
    t.score += s;
    t.count += 1;
    if (!t.last || a.date > t.last) t.last = a.date;
  }

  for (const t of totals.values()) t.score = settle(t.score);
  const sorted = [...totals.values()].sort(
    (a, b) => b.score - a.score || a.user.name.localeCompare(b.user.name),
  );
  let rank = 0;
  return sorted.map((t, i) => {
    if (i === 0 || sorted[i - 1].score !== t.score) rank = i + 1;
    return {
      rank,
      userId: t.user.id,
      name: t.user.name,
      avatarUrl: t.user.avatarUrl,
      score: t.score,
      activityCount: t.count,
      lastActivityAt: t.last,
    };
  });
}
