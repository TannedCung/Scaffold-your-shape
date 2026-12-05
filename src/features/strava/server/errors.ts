import 'server-only';
import type { StravaConnectError } from '@/features/strava/model';

/** Connecting Strava failed for a reason the return page explains to the user. */
export class StravaConnectFailure extends Error {
  constructor(
    readonly reason: StravaConnectError,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
  }
}
