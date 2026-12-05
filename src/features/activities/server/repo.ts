import 'server-only';
import { db, sql, type Db, type Sql } from '@/lib/db';
import { parseUnit } from '@/lib/units';
import { toUserSummaries } from '@/features/profile/server/summary';
import {
  activityTypeAliases,
  normalizeActivityType,
  type ActivityType,
} from '@/features/activities/vocabulary';
import type {
  Activity,
  ActivityImport,
  ActivityListParams,
  ActivitySegment,
  ScoringActivity,
} from '@/features/activities/model';
import { activityVisibleTo } from '@/features/activities/server/policy';

export type ActivityRecord = Omit<Activity, 'canEdit'>;

interface ActivityRow {
  id: string;
  user_id: string;
  type: string;
  name: string;
  date: string;
  value: number;
  unit: string;
  location: string | null;
  notes: string | null;
  source: string | null;
  url: string | null;
  strava_id: string | null;
  distance: number | null;
  moving_time: number | null;
  elapsed_time: number | null;
  total_elevation_gain: number | null;
  average_speed: number | null;
  max_speed: number | null;
  average_cadence: number | null;
  average_watts: number | null;
  average_temp: number | null;
  description: string | null;
  start_latlng: number[] | null;
  end_latlng: number[] | null;
  map_polyline: string | null;
  created_at: string | null;
  updated_at: string | null;
  author_name: string | null;
  author_avatar: string | null;
  total_count?: number;
}

// The route polyline lives in activities.map (Strava payload) for newer imports and in the
// legacy maps table for older ones.
const SELECT_ACTIVITY = sql`
  SELECT a.id, a.user_id, a.type, a.name, a.date, a.value, a.unit, a.location, a.notes,
         a.source, a.url, a.strava_id, a.distance, a.moving_time, a.elapsed_time,
         a.total_elevation_gain, a.average_speed, a.max_speed, a.average_cadence,
         a.average_watts, a.average_temp, a.description, a.start_latlng, a.end_latlng,
         COALESCE(
           NULLIF(a.map->>'summary_polyline', ''),
           (SELECT NULLIF(m.summary_polyline, '') FROM maps m WHERE m.activity_id = a.id LIMIT 1)
         ) AS map_polyline,
         a.created_at, a.updated_at, p.name AS author_name, p.avatar_url AS author_avatar
  FROM activities a
  JOIN profiles p ON p.id = a.user_id`;

async function toRecords(rows: ActivityRow[]): Promise<ActivityRecord[]> {
  const authors = await toUserSummaries(
    rows.map((r) => ({ id: r.user_id, name: r.author_name, avatar: r.author_avatar })),
  );
  return rows.map((r, i) => ({
    id: r.id,
    userId: r.user_id,
    author: authors[i],
    type: normalizeActivityType(r.type),
    name: r.name,
    date: r.date,
    value: r.value,
    unit: parseUnit(r.unit) ?? r.unit,
    location: r.location,
    notes: r.notes,
    source: r.source,
    url: r.url,
    stravaId: r.strava_id,
    distance: r.distance,
    movingTime: r.moving_time,
    elapsedTime: r.elapsed_time,
    totalElevationGain: r.total_elevation_gain,
    averageSpeed: r.average_speed,
    maxSpeed: r.max_speed,
    averageCadence: r.average_cadence,
    averageWatts: r.average_watts,
    averageTemp: r.average_temp,
    description: r.description,
    startLatlng: r.start_latlng,
    endLatlng: r.end_latlng,
    mapPolyline: r.map_polyline,
    createdAt: r.created_at ?? r.date,
    updatedAt: r.updated_at ?? r.created_at ?? r.date,
  }));
}

export async function findActivity(viewerId: string, id: string): Promise<ActivityRecord | null> {
  const row = await db.queryOne<ActivityRow>(
    sql`${SELECT_ACTIVITY} WHERE a.id = ${id} AND ${activityVisibleTo(viewerId)}`,
  );
  return row ? (await toRecords([row]))[0] : null;
}

/** Owner of an activity the viewer can see; null when it does not exist or is hidden. */
export async function findActivityOwner(viewerId: string, id: string): Promise<string | null> {
  const row = await db.queryOne<{ user_id: string }>(
    sql`SELECT a.user_id FROM activities a WHERE a.id = ${id} AND ${activityVisibleTo(viewerId)}`,
  );
  return row?.user_id ?? null;
}

/** The HTTP list query plus what server callers (clubs, challenges, MCP) may also filter on. */
export type ActivityFilters = ActivityListParams & {
  /** Whose activities; defaults to the viewer's own. */
  userIds?: string[];
  /** Inclusive window on the activity date (ISO). */
  from?: string | null;
  to?: string | null;
};

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

function filterClauses(viewerId: string, f: Omit<ActivityFilters, 'limit' | 'offset' | 'order'>) {
  const where: Sql[] = [
    activityVisibleTo(viewerId),
    sql`a.user_id = ANY(${f.userIds ?? [viewerId]})`,
  ];
  if (f.type) where.push(sql`lower(a.type) = ANY(${activityTypeAliases(f.type)})`);
  if (f.from) where.push(sql`a.date >= ${f.from}`);
  if (f.to) where.push(sql`a.date <= ${f.to}`);
  if (f.q) {
    const like = `%${escapeLike(f.q)}%`;
    where.push(sql`(a.name ILIKE ${like} OR a.notes ILIKE ${like} OR a.type ILIKE ${like})`);
  }
  return sql.join(where, sql` AND `);
}

export async function queryActivities(
  viewerId: string,
  f: ActivityFilters & { limit: number; offset: number },
): Promise<{ items: ActivityRecord[]; total: number }> {
  const result = await db.query<ActivityRow>(sql`
    SELECT s.*, count(*) OVER () AS total_count FROM (
      ${SELECT_ACTIVITY} WHERE ${filterClauses(viewerId, f)}
    ) s
    ORDER BY s.date ${sql.raw(f.order === 'oldest' ? 'ASC' : 'DESC')}, s.id
    LIMIT ${f.limit} OFFSET ${f.offset}`);
  return { items: await toRecords(result), total: result[0]?.total_count ?? 0 };
}

/** Every matching activity, unpaged, with only the fields scoring reads (leaderboards, progress). */
export async function queryScoringActivities(
  viewerId: string,
  f: Pick<ActivityFilters, 'type' | 'from' | 'to'> & { userIds: string[] },
): Promise<ScoringActivity[]> {
  const rows = await db.query<{
    user_id: string;
    type: string;
    value: number;
    unit: string;
    date: string;
    distance: number | null;
    moving_time: number | null;
    elapsed_time: number | null;
  }>(sql`
    SELECT a.user_id, a.type, a.value, a.unit, a.date, a.distance, a.moving_time, a.elapsed_time
    FROM activities a WHERE ${filterClauses(viewerId, f)}`);
  return rows.map((r) => ({
    userId: r.user_id,
    type: normalizeActivityType(r.type),
    value: r.value,
    unit: parseUnit(r.unit) ?? r.unit,
    date: r.date,
    distance: r.distance,
    movingTime: r.moving_time,
    elapsedTime: r.elapsed_time,
  }));
}

export async function findSegments(activityId: string): Promise<ActivitySegment[]> {
  const rows = await db.query<{
    id: number | string;
    name: string | null;
    distance: number | null;
    elapsed_time: number | null;
    average_watts: number | null;
  }>(sql`
    SELECT id, name, distance, elapsed_time, average_watts
    FROM segmentations WHERE activity_id = ${activityId}
    ORDER BY start_date NULLS LAST, id`);
  return rows.map((r) => ({
    id: String(r.id),
    name: r.name ?? 'Segment',
    distance: r.distance,
    elapsedTime: r.elapsed_time,
    averageWatts: r.average_watts,
  }));
}

/** Columns a user may write (create/update), already normalized. */
export interface ActivityFields {
  type: string;
  name: string;
  date: string;
  value: number;
  unit: string;
  location: string | null;
  notes: string | null;
}

export async function insertActivity(userId: string, f: ActivityFields): Promise<string> {
  const row = await db.one<{ id: string }>(sql`
    INSERT INTO activities (user_id, type, name, date, value, unit, location, notes, source)
    VALUES (${userId}, ${f.type}, ${f.name}, ${f.date}, ${f.value}, ${f.unit},
            ${f.location}, ${f.notes}, 'manual')
    RETURNING id`);
  return row.id;
}

export async function updateActivityFields(id: string, f: ActivityFields): Promise<void> {
  await db.query(sql`
    UPDATE activities
    SET type = ${f.type}, name = ${f.name}, date = ${f.date}, value = ${f.value},
        unit = ${f.unit}, location = ${f.location}, notes = ${f.notes}, updated_at = now()
    WHERE id = ${id}`);
}

export async function deleteActivityRow(id: string): Promise<void> {
  await db.query(sql`DELETE FROM activities WHERE id = ${id}`);
}

/** Imported activity with type/value/unit already normalized. */
type NormalizedImport = ActivityImport & { type: ActivityType };

function importColumns(a: NormalizedImport) {
  return {
    type: a.type,
    name: a.name,
    date: a.date,
    value: a.value,
    unit: a.unit,
    source: a.source,
    url: a.url ?? null,
    location: a.location ?? null,
    notes: a.notes ?? null,
    sport_type: a.sportType ?? null,
    distance: a.distance ?? null,
    moving_time: a.movingTime ?? null,
    elapsed_time: a.elapsedTime ?? null,
    total_elevation_gain: a.totalElevationGain ?? null,
    average_speed: a.averageSpeed ?? null,
    max_speed: a.maxSpeed ?? null,
    average_cadence: a.averageCadence ?? null,
    average_watts: a.averageWatts ?? null,
    average_temp: a.averageTemp ?? null,
    average_heartrate: a.averageHeartrate ?? null,
    max_heartrate: a.maxHeartrate ?? null,
    calories: a.calories ?? null,
    description: a.description ?? null,
    start_latlng: a.startLatlng ?? null,
    end_latlng: a.endLatlng ?? null,
    map: a.mapPolyline ? JSON.stringify({ summary_polyline: a.mapPolyline }) : null,
  };
}

/** Inserts or updates activities keyed by (user, strava id). */
export async function upsertImportedActivities(
  tx: Db,
  userId: string,
  items: NormalizedImport[],
): Promise<{ created: number; updated: number }> {
  const existing = await tx.query<{ id: string; strava_id: string }>(sql`
    SELECT id, strava_id FROM activities
    WHERE user_id = ${userId} AND strava_id = ANY(${items.map((i) => i.stravaId)})`);
  const idByStravaId = new Map(existing.map((r) => [r.strava_id, r.id]));
  let created = 0;
  for (const item of items) {
    const cols = importColumns(item);
    const names = Object.keys(cols);
    const values = Object.values(cols);
    const id = idByStravaId.get(item.stravaId);
    if (id) {
      const sets = names.map((n, i) => sql`${sql.raw(n)} = ${values[i]}`);
      await tx.query(
        sql`UPDATE activities SET ${sql.join(sets)}, updated_at = now() WHERE id = ${id}`,
      );
    } else {
      const row = await tx.one<{ id: string }>(sql`
        INSERT INTO activities (user_id, strava_id, ${sql.raw(names.join(', '))})
        VALUES (${userId}, ${item.stravaId}, ${sql.join(values.map((v) => sql`${v}`))})
        RETURNING id`);
      idByStravaId.set(item.stravaId, row.id);
      created += 1;
    }
  }
  return { created, updated: items.length - created };
}
