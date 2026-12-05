import 'server-only';
import { db, sql } from '@/lib/db';

/** One user's activities summed per UTC day, raw type and stored unit. */
export interface DayBucket {
  day: string;
  type: string;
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
  return db.queryOne<{ name: string; type: string; date: string; value: number; unit: string }>(sql`
    SELECT name, type, date, value, unit FROM activities
    WHERE user_id = ${userId} ORDER BY date DESC LIMIT 1`);
}
