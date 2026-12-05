import 'server-only';
import { signUserToken, verifyUserToken } from '@/lib/auth';
import { signInHref } from '@/config/site';
import { env } from '@/lib/env';
import { StravaConnectFailure } from '@/features/strava/server/errors';
import { getConnection, setConnection } from '@/features/strava/server/repo';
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
} from '@/features/strava/server/client';

/** Sign-in page that comes back to the Strava return page afterwards. */
export const signInUrl = () => new URL(signInHref(STRAVA_RETURN_PATH), env.NEXTAUTH_URL);

/** The return page carrying the connect result. */
export const connectResultUrl = (error?: StravaConnectError) =>
  new URL(`${STRAVA_RETURN_PATH}?${connectResultQuery(error)}`, env.NEXTAUTH_URL);

const SCOPES = 'read,activity:read,activity:read_all';
const STATE_AUDIENCE = 'strava-connect';
const STATE_TTL_SECONDS = 10 * 60;

/**
 * Strava authorize URL for `userId`. The `state` is a short-lived user-bound token, so a callback
 * can't attach someone else's athlete (CSRF).
 */
export async function authorizeUrl(userId: string): Promise<string> {
  const state = await signUserToken(STATE_AUDIENCE, userId, STATE_TTL_SECONDS);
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
  return (await verifyUserToken(STATE_AUDIENCE, state)) === userId;
}

async function exchangeConnectCode(code: string) {
  try {
    return await exchangeCode(code);
  } catch (error) {
    if (error instanceof StravaAuthError) {
      throw new StravaConnectFailure('invalid_request', 'Strava rejected the code', {
        cause: error,
      });
    }
    throw error;
  }
}

/**
 * Completes the OAuth flow: verifies `state`, exchanges `code` and stores the connection.
 * Failures the user can act on throw `StravaConnectFailure` with their reason.
 */
export async function connectStrava(
  userId: string,
  { code, state }: { code: string; state: string },
): Promise<void> {
  if (!(await stateBelongsTo(state, userId))) {
    throw new StravaConnectFailure('invalid_request', 'Invalid or expired OAuth state');
  }
  await setConnection(userId, await exchangeConnectCode(code));
}

export async function disconnectStrava(userId: string): Promise<void> {
  const connection = await getConnection(userId);
  // Without a usable token set there is nothing to revoke, but partial leftovers are still cleared.
  if (connection) {
    try {
      await deauthorize(await accessTokenFor(userId, connection));
    } catch (error) {
      // The athlete already revoked us on strava.com; there is nothing left to revoke.
      if (!(error instanceof StravaAuthError)) throw error;
    }
  }
  await setConnection(userId, null);
}
