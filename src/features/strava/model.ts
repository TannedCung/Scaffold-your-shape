import { z } from 'zod';
import { paths } from '@/config/site';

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

/** Response of GET /api/strava/connection. */
export type StravaStatus = { connected: false } | { connected: true; athleteId: string };

/** Where the browser starts the OAuth flow (the server builds the Strava URL and signed state). */
export const STRAVA_CONNECT_PATH = '/api/auth/strava/connect';

/** Page the OAuth callback returns to; it must render `StravaConnectPanel`, which reads the result. */
export const STRAVA_RETURN_PATH = paths.profile;

const StravaConnectError = z.enum(['access_denied', 'invalid_request', 'already_linked', 'failed']);
export type StravaConnectError = z.infer<typeof StravaConnectError>;

const CONNECT_ERROR_MESSAGES: Record<StravaConnectError, string> = {
  access_denied: 'Strava access was not granted.',
  invalid_request: 'The Strava connection request was invalid or expired. Please try again.',
  already_linked: 'This Strava account is already linked to another profile.',
  failed: 'Could not connect to Strava. Please try again.',
};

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
  return {
    ok: false,
    message:
      CONNECT_ERROR_MESSAGES[StravaConnectError.catch('failed').parse(params.get(REASON_PARAM))],
  };
}

/** `params` without the connect-result keys, for cleaning the URL after showing the result. */
export function withoutConnectResult(params: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(params);
  next.delete(RESULT_PARAM);
  next.delete(REASON_PARAM);
  return next;
}
