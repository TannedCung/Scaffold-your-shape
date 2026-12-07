import 'server-only';
import { db, sql, type Sql } from '@/lib/db';
import { resolveImageUrl } from '@/features/uploads/server/storage';
import type { UserSummary } from '@/features/profile/model';

/** The profile columns a user summary is built from. */
export interface ProfileRef {
  id: string;
  name: string | null;
  avatar: string | null;
}

/** The columns `profileRefColumns` adds to a row. */
export interface ProfileRefRow {
  profile_id: string;
  profile_name: string | null;
  profile_avatar: string | null;
}

/**
 * Selects what a user summary needs from `profiles` (aliased `alias` in the query) as
 * `profile_id`, `profile_name`, `profile_avatar`; read it back with `profileRefFrom`.
 */
export function profileRefColumns(alias: string): Sql {
  return sql`${sql.raw(
    `${alias}.id AS profile_id, ${alias}.name AS profile_name, ${alias}.avatar_url AS profile_avatar`,
  )}`;
}

export function profileRefFrom(row: ProfileRefRow): ProfileRef {
  return { id: row.profile_id, name: row.profile_name, avatar: row.profile_avatar };
}

const UNKNOWN_NAME = 'Unknown user';

/** How profiles are shown as users: name fallback and avatar URLs (each stored avatar resolved once). */
export async function toUserSummaries(refs: ProfileRef[]): Promise<UserSummary[]> {
  const distinct = [...new Set(refs.flatMap((r) => (r.avatar ? [r.avatar] : [])))];
  const urls = new Map(
    await Promise.all(distinct.map(async (v) => [v, await resolveImageUrl(v)] as const)),
  );
  return refs.map((r) => ({
    id: r.id,
    name: r.name ?? UNKNOWN_NAME,
    avatarUrl: r.avatar ? (urls.get(r.avatar) ?? null) : null,
  }));
}

/** Summaries for user ids (unknown ids are skipped), in no particular order. */
export async function getUserSummaries(userIds: string[]): Promise<UserSummary[]> {
  if (userIds.length === 0) return [];
  const rows = await db.query<ProfileRefRow>(
    sql`SELECT ${profileRefColumns('p')} FROM profiles p WHERE p.id = ANY(${userIds})`,
  );
  return toUserSummaries(rows.map(profileRefFrom));
}
