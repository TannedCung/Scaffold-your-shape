import 'server-only';
import { db, sql, type Sql } from '@/lib/db';
import { resolveImageUrl } from '@/features/uploads/server/storage';
import { ANY_ACTIVITY_TYPE, normalizeActivityType } from '@/features/activities/vocabulary';
import { pointsFor, type PointRate } from '@/features/points/scoring';
import type { LeaderboardEntry } from '@/features/points/model';

/** The fields of an activity that scoring needs. */
export interface ScoredActivity {
  type: string;
  value: number;
  unit: string;
  date: string;
}

export interface RankOptions {
  /** Everyone to rank (members/participants); users without activities rank with score 0. */
  userIds: string[];
  /** Inclusive window on the activity date (ISO). */
  from?: string | null;
  to?: string | null;
  /** Only count this activity type (any spelling); null or `ANY_ACTIVITY_TYPE` counts all. */
  activityType?: string | null;
  /** Rate tables for `score: 'points'`, most specific first (see `getRateTables`). */
  rateTables?: PointRate[][];
  /**
   * How one activity scores: `'points'` (default) uses `pointsFor` with `rateTables`; challenges
   * pass e.g. `(a) => progressFor(challenge, a, rateTables)`.
   */
  score?: 'points' | ((activity: ScoredActivity) => number);
}

interface Row {
  user_id: string;
  name: string | null;
  avatar_url: string | null;
  type: string | null;
  value: number | null;
  unit: string | null;
  date: string | null;
}

/**
 * Ranks users by the summed score of their activities (one SQL query, scored in code with
 * scoring.ts). Ties share a rank (1, 1, 3); order within a tie is by name.
 */
export async function rankParticipants(options: RankOptions): Promise<LeaderboardEntry[]> {
  const { userIds, from, to, activityType, rateTables = [], score = 'points' } = options;
  if (userIds.length === 0) return [];

  const window: Sql[] = [];
  if (from) window.push(sql`AND a.date >= ${from}`);
  if (to) window.push(sql`AND a.date <= ${to}`);
  const rows = await db.query<Row>(sql`
    SELECT p.id AS user_id, p.name, p.avatar_url, a.type, a.value, a.unit, a.date
    FROM profiles p
    LEFT JOIN activities a ON a.user_id = p.id ${sql.join(window, sql` `)}
    WHERE p.id = ANY(${userIds})`);

  const wanted =
    activityType && activityType !== ANY_ACTIVITY_TYPE ? normalizeActivityType(activityType) : null;
  const scoreOf = score === 'points' ? (a: ScoredActivity) => pointsFor(a, rateTables) : score;

  const totals = new Map<
    string,
    {
      name: string | null;
      avatar: string | null;
      score: number;
      count: number;
      last: string | null;
    }
  >();
  for (const r of rows) {
    const t = totals.get(r.user_id) ?? {
      name: r.name,
      avatar: r.avatar_url,
      score: 0,
      count: 0,
      last: null,
    };
    totals.set(r.user_id, t);
    if (r.type === null || r.value === null || r.unit === null || r.date === null) continue;
    if (wanted && normalizeActivityType(r.type) !== wanted) continue;
    const s = scoreOf({ type: r.type, value: r.value, unit: r.unit, date: r.date });
    if (s <= 0) continue;
    t.score += s;
    t.count += 1;
    if (!t.last || r.date > t.last) t.last = r.date;
  }

  const sorted = [...totals.entries()].sort(
    ([, a], [, b]) => b.score - a.score || (a.name ?? '').localeCompare(b.name ?? ''),
  );
  const avatars = await Promise.all(sorted.map(([, t]) => resolveImageUrl(t.avatar)));
  let rank = 0;
  return sorted.map(([userId, t], i) => {
    if (i === 0 || sorted[i - 1][1].score !== t.score) rank = i + 1;
    return {
      rank,
      userId,
      name: t.name ?? 'Unknown user',
      avatarUrl: avatars[i],
      score: t.score,
      activityCount: t.count,
      lastActivityAt: t.last,
    };
  });
}
