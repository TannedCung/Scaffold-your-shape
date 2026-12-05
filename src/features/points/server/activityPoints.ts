import 'server-only';
import type { ScoringActivity } from '@/features/activities/model';
import { pointsFor } from '@/features/points/scoring';
import { getRateTables } from '@/features/points/server/rates';

/** Points for one activity under the global rates (no club or challenge overrides). */
export async function globalPointsFor(
  activity: Pick<ScoringActivity, 'type' | 'value' | 'unit'>,
): Promise<number> {
  return pointsFor(activity, await getRateTables());
}
