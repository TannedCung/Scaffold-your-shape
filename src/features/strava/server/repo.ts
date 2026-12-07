import 'server-only';
import { db, isUniqueViolation, sql } from '@/lib/db';
import type { StravaStatus } from '@/features/strava/model';
import { StravaConnectFailure } from '@/features/strava/server/errors';

/** A user's stored Strava link. The credentials live in the `strava_*` columns of `profiles`. */
export interface StravaConnection {
  athleteId: string;
  accessToken: string;
  refreshToken: string;
  /** Unix seconds, as returned by Strava. */
  expiresAt: number;
}

interface ConnectionRow {
  strava_id: string | null;
  strava_access_token: string | null;
  strava_refresh_token: string | null;
  strava_token_expires_at: number | null;
}

/** The stored connection for `userId`; null unless the athlete id and a complete token set are stored. */
export async function getConnection(userId: string): Promise<StravaConnection | null> {
  const row = await db.queryOne<ConnectionRow>(sql`
    SELECT strava_id, strava_access_token, strava_refresh_token, strava_token_expires_at
    FROM profiles WHERE id = ${userId}
  `);
  if (!row) return null;
  const { strava_id, strava_access_token, strava_refresh_token, strava_token_expires_at } = row;
  return strava_id && strava_access_token && strava_refresh_token && strava_token_expires_at != null
    ? {
        athleteId: strava_id,
        accessToken: strava_access_token,
        refreshToken: strava_refresh_token,
        expiresAt: strava_token_expires_at,
      }
    : null;
}

/** "Connected" means `getConnection` finds a usable link; nothing else decides it. */
export async function getStravaStatus(userId: string): Promise<StravaStatus> {
  const connection = await getConnection(userId);
  return connection ? { connected: true, athleteId: connection.athleteId } : { connected: false };
}

/**
 * Stores (or, with null, clears) the user's Strava link. Throws `StravaConnectFailure('already_linked')` if the athlete is
 * already linked to another profile (unique index from migration 20261205000300).
 */
export async function setConnection(
  userId: string,
  connection: StravaConnection | null,
): Promise<void> {
  await db
    .query(
      sql`
    UPDATE profiles SET
      strava_id = ${connection?.athleteId ?? null},
      strava_access_token = ${connection?.accessToken ?? null},
      strava_refresh_token = ${connection?.refreshToken ?? null},
      strava_token_expires_at = ${connection?.expiresAt ?? null},
      updated_at = now()
    WHERE id = ${userId}
  `,
    )
    .catch((error: unknown) => {
      if (isUniqueViolation(error, 'profiles_strava_id_key')) {
        throw new StravaConnectFailure(
          'already_linked',
          'This Strava account is already linked to another profile',
        );
      }
      throw error;
    });
}
