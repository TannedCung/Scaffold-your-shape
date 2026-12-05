import 'server-only';
import { db, isUniqueViolation, sql, type Sql } from '@/lib/db';
import { conflict } from '@/lib/http';
import { resolveImageUrl } from '@/features/uploads/server/storage';
import type { ProfilePatch, ProfileView } from '@/features/profile/model';

export interface StravaConnection {
  athleteId: string;
  accessToken: string;
  refreshToken: string;
  /** Unix seconds, as returned by Strava. */
  expiresAt: number;
}

/** Full profile row, Strava credentials included. Server-only: never send it to a client. */
export interface ProfileRecord {
  id: string;
  email: string;
  name: string | null;
  /** Stored image value: R2 key or external URL (see features/uploads). */
  avatarUrl: string | null;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
  /** Null unless the athlete id and a complete token set are stored. */
  strava: StravaConnection | null;
}

interface ProfileRow {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
  strava_id: string | null;
  strava_access_token: string | null;
  strava_refresh_token: string | null;
  strava_token_expires_at: number | null;
}

function toRecord(row: ProfileRow): ProfileRecord {
  const { strava_id, strava_access_token, strava_refresh_token, strava_token_expires_at } = row;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    avatarUrl: row.avatar_url,
    bio: row.bio,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    strava:
      strava_id && strava_access_token && strava_refresh_token && strava_token_expires_at != null
        ? {
            athleteId: strava_id,
            accessToken: strava_access_token,
            refreshToken: strava_refresh_token,
            expiresAt: strava_token_expires_at,
          }
        : null,
  };
}

async function toView(record: ProfileRecord): Promise<ProfileView> {
  return {
    id: record.id,
    email: record.email,
    name: record.name,
    avatarUrl: await resolveImageUrl(record.avatarUrl),
    bio: record.bio,
    stravaConnected: record.strava !== null,
    ...(record.strava && { stravaAthleteId: record.strava.athleteId }),
    createdAt: record.createdAt,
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

export async function getProfileRecord(id: string): Promise<ProfileRecord | null> {
  const row = await db.queryOne<ProfileRow>(sql`SELECT * FROM profiles WHERE id = ${id}`);
  return row && toRecord(row);
}

export async function getProfileView(id: string): Promise<ProfileView | null> {
  const record = await getProfileRecord(id);
  return record && toView(record);
}

/** Applies an allow-listed patch; returns null if the profile does not exist. */
export async function updateProfile(id: string, patch: ProfilePatch): Promise<ProfileView | null> {
  const sets: Sql[] = [sql`updated_at = now()`];
  if (patch.name !== undefined) sets.push(sql`name = ${patch.name}`);
  if (patch.bio !== undefined) sets.push(sql`bio = ${patch.bio}`);
  if (patch.avatarUrl !== undefined) sets.push(sql`avatar_url = ${patch.avatarUrl}`);
  const row = await db.queryOne<ProfileRow>(sql`
    UPDATE profiles SET ${sql.join(sets)} WHERE id = ${id} RETURNING *
  `);
  return row && toView(toRecord(row));
}

/**
 * Stores (or, with null, clears) the user's Strava athlete id and tokens. Returns false if the
 * profile does not exist; throws `conflict()` if the athlete is already linked to another profile.
 */
export async function setStravaConnection(
  id: string,
  connection: StravaConnection | null,
): Promise<boolean> {
  const row = await db
    .queryOne<{ id: string }>(
      sql`
    UPDATE profiles SET
      strava_id = ${connection?.athleteId ?? null},
      strava_access_token = ${connection?.accessToken ?? null},
      strava_refresh_token = ${connection?.refreshToken ?? null},
      strava_token_expires_at = ${connection?.expiresAt ?? null},
      updated_at = now()
    WHERE id = ${id}
    RETURNING id
  `,
    )
    .catch((error: unknown) => {
      if (isUniqueViolation(error, 'profiles_strava_id_key')) {
        throw conflict('This Strava account is already linked to another profile');
      }
      throw error;
    });
  return row !== null;
}
