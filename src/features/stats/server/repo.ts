import 'server-only';
import { db, sql } from '@/lib/db';
import type { ActivityType } from '@/features/activities/vocabulary';

// type and unit are stored canonical (normalized on write; 20261205000600 for older rows).

/** One user's activities summed per UTC day, type and unit. */
export interface DayBucket {
  day: string;
  type: ActivityType;
  unit: string;
  count: number;
  total: number;
}

export function dayBuckets(userId: string): Promise<DayBucket[]> {
  return db.query<DayBucket>(sql`
    SELECT to_char(date AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, type, unit,
           count(*)::int AS count, sum(value) AS total
    FROM activities
    WHERE user_id = ${userId}
    GROUP BY 1, 2, 3`);
}

export function latestActivity(userId: string) {
  return db.queryOne<{
    name: string;
    type: ActivityType;
    date: string;
    value: number;
    unit: string;
  }>(sql`
    SELECT name, type, date, value, unit FROM activities
    WHERE user_id = ${userId} ORDER BY date DESC LIMIT 1`);
}
