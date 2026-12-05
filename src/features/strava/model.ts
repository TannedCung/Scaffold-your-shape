/** Strava API contract: import input/result and the connect-result query-string protocol. */
import { z } from 'zod';

/** Body of POST /api/strava/import-activities. Dates are calendar days (YYYY-MM-DD, UTC). */
export const StravaImportInput = z.object({
  perPage: z.number().int().min(1).max(100).default(30),
  page: z.number().int().min(1).max(100).default(1),
  after: z.iso.date().optional(),
  before: z.iso.date().optional(),
});
export type StravaImportInput = z.input<typeof StravaImportInput>;
export type StravaImportParams = z.output<typeof StravaImportInput>;

/** Response of the import: how many Strava activities were fetched, and how many were new vs refreshed. */
export interface StravaImportResult {
  fetched: number;
  created: number;
  updated: number;
}

/** Where the browser starts the OAuth flow (the server builds the Strava URL and signed state). */
export const STRAVA_CONNECT_PATH = '/api/auth/strava/connect';

/** Page the OAuth callback returns to. */
export const STRAVA_RETURN_PATH = '/profile';

export const STRAVA_CONNECT_ERRORS = {
  access_denied: 'Strava access was not granted.',
  invalid_request: 'The Strava connection request was invalid or expired. Please try again.',
  already_linked: 'This Strava account is already linked to another profile.',
  failed: 'Could not connect to Strava. Please try again.',
} as const;
export type StravaConnectError = keyof typeof STRAVA_CONNECT_ERRORS;

const RESULT_PARAM = 'strava';
const REASON_PARAM = 'reason';

/**
 * The connect result is reported to the return page as `?strava=connected` or
 * `?strava=error&reason=<StravaConnectError>`; these two functions are the only writer and reader.
 */
export function connectResultQuery(error?: StravaConnectError): string {
  const params = new URLSearchParams(
    error ? { [RESULT_PARAM]: 'error', [REASON_PARAM]: error } : { [RESULT_PARAM]: 'connected' },
  );
  return params.toString();
}

export function parseConnectResult(
  params: Pick<URLSearchParams, 'get'>,
): { ok: true } | { ok: false; message: string } | null {
  const result = params.get(RESULT_PARAM);
  if (result === 'connected') return { ok: true };
  if (result !== 'error') return null;
  const reason = params.get(REASON_PARAM);
  const known = reason !== null && Object.hasOwn(STRAVA_CONNECT_ERRORS, reason);
  return {
    ok: false,
    message: STRAVA_CONNECT_ERRORS[known ? (reason as StravaConnectError) : 'failed'],
  };
}

/** `params` without the connect-result keys, for cleaning the URL after showing the result. */
export function withoutConnectResult(params: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(params);
  next.delete(RESULT_PARAM);
  next.delete(REASON_PARAM);
  return next;
}
