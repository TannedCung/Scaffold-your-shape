import 'server-only';
import { decode, encode } from 'next-auth/jwt';
import { env } from '@/lib/env';
import { badRequest } from '@/lib/http';
import { setStravaConnection } from '@/features/profile/server/repo';
import {
  STRAVA_RETURN_PATH,
  connectResultQuery,
  type StravaConnectError,
} from '@/features/strava/model';
import {
  STRAVA_AUTHORIZE_URL,
  StravaAuthError,
  accessTokenFor,
  deauthorize,
  exchangeCode,
  getConnection,
} from '@/features/strava/server/client';

/** Sign-in page that comes back to the Strava return page afterwards. */
export const signInUrl = () =>
  new URL(`/sign-in?callbackUrl=${encodeURIComponent(STRAVA_RETURN_PATH)}`, env.NEXTAUTH_URL);

/** The return page carrying the connect result. */
export const connectResultUrl = (error?: StravaConnectError) =>
  new URL(`${STRAVA_RETURN_PATH}?${connectResultQuery(error)}`, env.NEXTAUTH_URL);

const SCOPES = 'read,activity:read,activity:read_all';
const STATE_AUDIENCE = 'strava-connect';
const STATE_TTL_SECONDS = 10 * 60;

/**
 * Strava authorize URL for `userId`. The `state` is a short-lived token signed with the
 * NextAuth secret and bound to the user, so a callback can't attach someone else's athlete (CSRF).
 */
export async function authorizeUrl(userId: string): Promise<string> {
  const state = await encode({
    token: { id: userId, sub: userId, aud: STATE_AUDIENCE },
    secret: env.NEXTAUTH_SECRET,
    maxAge: STATE_TTL_SECONDS,
  });
  const url = new URL(STRAVA_AUTHORIZE_URL);
  url.search = new URLSearchParams({
    client_id: env.STRAVA_CLIENT_ID,
    redirect_uri: env.STRAVA_REDIRECT_URI,
    response_type: 'code',
    approval_prompt: 'auto',
    scope: SCOPES,
    state,
  }).toString();
  return url.toString();
}

async function stateBelongsTo(state: string, userId: string): Promise<boolean> {
  try {
    const payload = await decode({ token: state, secret: env.NEXTAUTH_SECRET });
    return payload?.aud === STATE_AUDIENCE && payload.sub === userId;
  } catch {
    return false;
  }
}

/** Completes the OAuth flow: verifies `state`, exchanges `code` and stores the connection. */
export async function connectStrava(
  userId: string,
  { code, state }: { code: string; state: string },
): Promise<void> {
  if (!(await stateBelongsTo(state, userId))) throw badRequest('Invalid or expired OAuth state');
  await setStravaConnection(userId, await exchangeCode(code));
}

/** Revokes access at Strava and clears the stored connection. */
export async function disconnectStrava(userId: string): Promise<void> {
  const connection = await getConnection(userId);
  if (!connection) return;
  try {
    await deauthorize(await accessTokenFor(userId, connection));
  } catch (error) {
    // The athlete already revoked us on strava.com; there is nothing left to revoke.
    if (!(error instanceof StravaAuthError)) throw error;
  }
  await setStravaConnection(userId, null);
}
