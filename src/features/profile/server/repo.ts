import 'server-only';
import { db, sql, type Sql } from '@/lib/db';
import { resolveImageUrl } from '@/features/uploads/server/storage';
import type { ProfilePatch, ProfileView } from '@/features/profile/model';

interface ProfileRow {
  id: string;
  email: string;
  name: string | null;
  /** Stored image value: R2 key or external URL (see features/uploads). */
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
  /** The Strava athlete id; the Strava credentials belong to features/strava. */
  strava_id: string | null;
}

const PROFILE_COLUMNS = sql`id, email, name, avatar_url, bio, created_at, strava_id`;

async function toView(row: ProfileRow): Promise<ProfileView> {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    avatarUrl: await resolveImageUrl(row.avatar_url),
    bio: row.bio,
    stravaConnected: row.strava_id !== null,
    ...(row.strava_id && { stravaAthleteId: row.strava_id }),
    createdAt: row.created_at,
  };
}

/** Creates the profile on first sign-in; an existing row (and its user-edited fields) is left alone. */
export async function ensureProfile(user: {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
}): Promise<void> {
  await db.query(sql`
    INSERT INTO profiles (id, email, name, avatar_url)
    VALUES (${user.id}, ${user.email}, ${user.name ?? null}, ${user.image ?? null})
    ON CONFLICT (id) DO NOTHING
  `);
}

export async function getProfileView(id: string): Promise<ProfileView | null> {
  const row = await db.queryOne<ProfileRow>(
    sql`SELECT ${PROFILE_COLUMNS} FROM profiles WHERE id = ${id}`,
  );
  return row && toView(row);
}

/** Applies an allow-listed patch; returns null if the profile does not exist. */
export async function updateProfile(id: string, patch: ProfilePatch): Promise<ProfileView | null> {
  const sets: Sql[] = [sql`updated_at = now()`];
  if (patch.name !== undefined) sets.push(sql`name = ${patch.name}`);
  if (patch.bio !== undefined) sets.push(sql`bio = ${patch.bio}`);
  if (patch.avatarUrl !== undefined) sets.push(sql`avatar_url = ${patch.avatarUrl}`);
  const row = await db.queryOne<ProfileRow>(sql`
    UPDATE profiles SET ${sql.join(sets)} WHERE id = ${id} RETURNING ${PROFILE_COLUMNS}
  `);
  return row && toView(row);
}
