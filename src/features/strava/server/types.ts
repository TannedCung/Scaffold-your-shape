import 'server-only';
import { z } from 'zod';

/** Response of POST /oauth/token (code exchange and refresh). `athlete` is only sent on exchange. */
export const StravaToken = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  expires_at: z.number(),
  athlete: z.object({ id: z.number() }).optional(),
});
export type StravaToken = z.infer<typeof StravaToken>;

const num = z.number().nullish();

export const StravaSegmentEffort = z.object({
  id: z.number(),
  name: z.string(),
  distance: num,
  elapsed_time: num,
  moving_time: num,
  average_watts: num,
  start_date: z.string().nullish(),
});

/** The fields we use from a Strava activity (GET /athlete/activities returns the summary form). */
export const StravaActivity = z.object({
  id: z.number(),
  name: z.string(),
  type: z.string(),
  sport_type: z.string().nullish(),
  start_date: z.string(),
  distance: num,
  moving_time: num,
  elapsed_time: num,
  total_elevation_gain: num,
  average_speed: num,
  max_speed: num,
  average_cadence: num,
  average_watts: num,
  average_temp: num,
  average_heartrate: num,
  max_heartrate: num,
  calories: num,
  description: z.string().nullish(),
  start_latlng: z.array(z.number()).nullish(),
  end_latlng: z.array(z.number()).nullish(),
  map: z.object({ summary_polyline: z.string().nullish() }).nullish(),
  // Only the detailed activity (GET /activities/{id}) carries segment efforts.
  segment_efforts: z.array(StravaSegmentEffort).nullish(),
});
export type StravaActivity = z.infer<typeof StravaActivity>;
