import 'server-only';
import type { ZodType } from 'zod';
import { env } from '@/lib/env';
import { HttpError } from '@/lib/http';
import {
  getProfileRecord,
  setStravaConnection,
  type StravaConnection,
} from '@/features/profile/server/repo';
import { StravaToken } from '@/features/strava/server/types';

const STRAVA_URL = 'https://www.strava.com';
export const STRAVA_AUTHORIZE_URL = `${STRAVA_URL}/oauth/authorize`;
const TOKEN_URL = `${STRAVA_URL}/oauth/token`;
const DEAUTHORIZE_URL = `${STRAVA_URL}/oauth/deauthorize`;
const API_URL = `${STRAVA_URL}/api/v3`;

/** Refresh this many seconds before the access token expires. */
const EXPIRY_MARGIN_SECONDS = 60;

/** Strava rejected our credentials (bad code, or the athlete revoked access). */
export class StravaAuthError extends HttpError {
  constructor() {
    super(400, 'Strava access was revoked or is invalid. Reconnect Strava and try again.');
  }
}

async function call(url: string, init: RequestInit = {}): Promise<unknown> {
  const response = await fetch(url, { ...init, cache: 'no-store' });
  if (!response.ok) {
    console.error(
      `Strava ${init.method ?? 'GET'} ${new URL(url).pathname} failed: ${response.status}`,
      await response.text(),
    );
    if (response.status === 400 || response.status === 401) throw new StravaAuthError();
    throw new HttpError(502, 'Strava request failed. Please try again later.');
  }
  return response.status === 204 ? null : response.json();
}

async function postToken(grant: Record<string, string>): Promise<StravaToken> {
  const data = await call(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: env.STRAVA_CLIENT_ID,
      client_secret: env.STRAVA_CLIENT_SECRET,
      ...grant,
    }),
  });
  return StravaToken.parse(data);
}

/** Exchanges an OAuth code for the athlete id and tokens. */
export async function exchangeCode(code: string): Promise<StravaConnection> {
  const token = await postToken({ code, grant_type: 'authorization_code' });
  if (!token.athlete) throw new HttpError(502, 'Strava did not return the athlete');
  return {
    athleteId: String(token.athlete.id),
    accessToken: token.access_token,
    refreshToken: token.refresh_token,
    expiresAt: token.expires_at,
  };
}

/** A usable access token for `userId`'s stored connection, refreshing (and saving) it when it is about to expire. */
export async function accessTokenFor(
  userId: string,
  connection: StravaConnection,
): Promise<string> {
  if (connection.expiresAt > Date.now() / 1000 + EXPIRY_MARGIN_SECONDS) {
    return connection.accessToken;
  }
  const token = await postToken({
    refresh_token: connection.refreshToken,
    grant_type: 'refresh_token',
  });
  await setStravaConnection(userId, {
    athleteId: connection.athleteId,
    accessToken: token.access_token,
    refreshToken: token.refresh_token,
    expiresAt: token.expires_at,
  });
  return token.access_token;
}

/** The stored connection for `userId`, or null if they have not connected Strava. */
export async function getConnection(userId: string): Promise<StravaConnection | null> {
  return (await getProfileRecord(userId))?.strava ?? null;
}

/** GET a Strava API path with the athlete's token, validating the response shape. */
export async function stravaGet<T>(
  accessToken: string,
  path: string,
  query: Record<string, string | number | undefined>,
  schema: ZodType<T>,
): Promise<T> {
  const params = new URLSearchParams(
    Object.entries(query).flatMap(([k, v]) => (v === undefined ? [] : [[k, String(v)]])),
  );
  const data = await call(`${API_URL}${path}?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return schema.parse(data);
}

/** Revokes our app's access for the athlete at Strava. */
export async function deauthorize(accessToken: string): Promise<void> {
  await call(DEAUTHORIZE_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
