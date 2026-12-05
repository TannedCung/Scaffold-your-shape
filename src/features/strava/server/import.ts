import 'server-only';
import { badRequest } from '@/lib/http';
import { dimensionOf } from '@/lib/units';
import { activityTypeDef, normalizeActivityType } from '@/features/activities/vocabulary';
import type { ActivityImport } from '@/features/activities/model';
import { importActivities } from '@/features/activities/server/ops';
import type { StravaImportParams, StravaImportResult } from '@/features/strava/model';
import { STRAVA_URL, accessTokenFor, listAthleteActivities } from '@/features/strava/server/client';
import { getConnection } from '@/features/strava/server/repo';
import type { StravaActivity } from '@/features/strava/server/types';

const toUnixSeconds = (day: string | undefined) =>
  day === undefined ? undefined : Math.floor(Date.parse(`${day}T00:00:00Z`) / 1000);

/**
 * The measured quantity Strava gives us for this activity, in Strava's units: distance in meters
 * for distance-based types, otherwise moving time. `importActivities` converts it to the type's
 * primary unit.
 */
function measure(a: StravaActivity): { value: number; unit: string } {
  const type = a.sport_type ?? a.type;
  if (
    dimensionOf(activityTypeDef(normalizeActivityType(type)).primaryUnit) === 'distance' &&
    a.distance
  ) {
    return { value: a.distance, unit: 'meters' };
  }
  return { value: (a.moving_time ?? a.elapsed_time ?? 0) / 60, unit: 'minutes' };
}

function toActivityImport(a: StravaActivity): ActivityImport {
  const type = a.sport_type ?? a.type;
  return {
    stravaId: String(a.id),
    type,
    sportType: a.sport_type ?? null,
    name: a.name,
    date: a.start_date,
    ...measure(a),
    source: 'Strava',
    url: `${STRAVA_URL}/activities/${a.id}`,
    notes: a.description ?? null,
    description: a.description ?? null,
    distance: a.distance ?? null,
    movingTime: a.moving_time ?? null,
    elapsedTime: a.elapsed_time ?? null,
    totalElevationGain: a.total_elevation_gain ?? null,
    averageSpeed: a.average_speed ?? null,
    maxSpeed: a.max_speed ?? null,
    averageCadence: a.average_cadence ?? null,
    averageWatts: a.average_watts ?? null,
    averageTemp: a.average_temp ?? null,
    averageHeartrate: a.average_heartrate ?? null,
    maxHeartrate: a.max_heartrate ?? null,
    calories: a.calories ?? null,
    startLatlng: a.start_latlng?.length ? a.start_latlng : null,
    endLatlng: a.end_latlng?.length ? a.end_latlng : null,
    mapPolyline: a.map?.summary_polyline || null,
  };
}

/** Fetches one page of the athlete's Strava activities and upserts them (by Strava id) for `userId`. */
export async function importFromStrava(
  userId: string,
  input: StravaImportParams,
): Promise<StravaImportResult> {
  const connection = await getConnection(userId);
  if (!connection) throw badRequest('Not connected to Strava');
  const activities = await listAthleteActivities(await accessTokenFor(userId, connection), {
    page: input.page,
    per_page: input.perPage,
    after: toUnixSeconds(input.after),
    before: toUnixSeconds(input.before),
  });
  const { created, updated } = await importActivities(userId, activities.map(toActivityImport));
  return { fetched: activities.length, created, updated };
}
