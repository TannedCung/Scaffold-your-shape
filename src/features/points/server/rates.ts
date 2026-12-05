import 'server-only';
import { db, sql, transaction } from '@/lib/db';
import type { ActivityType } from '@/features/activities/vocabulary';
import { BUILT_IN_RATES, layerRates } from '@/features/points/scoring';
import type { PointRate, PointRateSettings, RateScope } from '@/features/points/model';

// Rate precedence: a club's or challenge's overrides, then the global `activity_point_conversion`
// table (operator overrides; no migration seeds it), then the vocabulary's built-in rates.

const SCOPE_TABLES: Record<RateScope, { table: string; column: string }> = {
  club: { table: 'club_activity_point_conversion', column: 'club_id' },
  challenge: { table: 'challenge_activity_point_conversion', column: 'challenge_id' },
};

// activity_type and unit are stored canonical (validated on write; 20261205000600 for older rows).
interface RateRow {
  activity_type: ActivityType;
  unit: string;
  rate: number;
}

const toRate = (r: RateRow): PointRate => ({
  activityType: r.activity_type,
  unit: r.unit,
  rate: r.rate,
});

async function getGlobalRates(): Promise<PointRate[]> {
  const rows = await db.query<RateRow>(
    sql`SELECT activity_type, unit, rate FROM activity_point_conversion ORDER BY activity_type, unit`,
  );
  return rows.map(toRate);
}

async function getScopeRates(scope: RateScope, scopeId: string): Promise<PointRate[]> {
  const { table, column } = SCOPE_TABLES[scope];
  const rows = await db.query<RateRow>(sql`
    SELECT activity_type, unit, rate FROM ${sql.raw(table)}
    WHERE ${sql.raw(column)} = ${scopeId}
    ORDER BY activity_type, unit`);
  return rows.map(toRate);
}

/** Rate tables to score with, most specific first; `pointsFor` adds the built-in rates last. */
export async function getRateTables(
  scope: { clubId: string } | { challengeId: string } | Record<string, never> = {},
): Promise<PointRate[][]> {
  const override =
    'clubId' in scope
      ? getScopeRates('club', scope.clubId)
      : 'challengeId' in scope
        ? getScopeRates('challenge', scope.challengeId)
        : null;
  const [own, global] = await Promise.all([override, getGlobalRates()]);
  return own ? [own, global] : [global];
}

/** A scope's overrides and the effective defaults they apply to. Callers check access and pass `canEdit`. */
export async function getPointRateSettings(
  scope: RateScope,
  scopeId: string,
  canEdit: boolean,
): Promise<PointRateSettings> {
  const [overrides, global] = await Promise.all([getScopeRates(scope, scopeId), getGlobalRates()]);
  return { overrides, defaults: layerRates(global, BUILT_IN_RATES), canEdit };
}

/** Replaces a scope's overrides atomically and returns the new settings. Callers check `canEdit` first. */
export async function replaceRates(
  scope: RateScope,
  scopeId: string,
  rates: PointRate[],
): Promise<PointRateSettings> {
  const { table, column } = SCOPE_TABLES[scope];
  await transaction(async (tx) => {
    await tx.query(sql`DELETE FROM ${sql.raw(table)} WHERE ${sql.raw(column)} = ${scopeId}`);
    if (rates.length === 0) return;
    const rows = rates.map((r) => sql`(${scopeId}, ${r.activityType}, ${r.unit}, ${r.rate})`);
    await tx.query(sql`
      INSERT INTO ${sql.raw(table)} (${sql.raw(column)}, activity_type, unit, rate)
      VALUES ${sql.join(rows)}
      ON CONFLICT (${sql.raw(column)}, activity_type, unit) DO UPDATE SET rate = EXCLUDED.rate`);
  });
  return getPointRateSettings(scope, scopeId, true);
}
