import 'server-only';
import { db, sql } from '@/lib/db';
import { resolveImageUrl } from '@/features/uploads/server/storage';
import type { UserSummary } from '@/features/profile/model';

/** Profile columns a query selected for showing a user (`profiles.id`, `.name`, `.avatar_url`). */
export interface ProfileRef {
  id: string;
  name: string | null;
  avatar: string | null;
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
  const rows = await db.query<{ id: string; name: string | null; avatar_url: string | null }>(
    sql`SELECT id, name, avatar_url FROM profiles WHERE id = ANY(${userIds})`,
  );
  return toUserSummaries(rows.map((r) => ({ id: r.id, name: r.name, avatar: r.avatar_url })));
}
