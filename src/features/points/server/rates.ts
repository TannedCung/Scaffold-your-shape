import 'server-only';
import { db, sql, transaction } from '@/lib/db';
import type { PointRate } from '@/features/points/scoring';

/** A rate table that overrides the global one for a club or a challenge. */
export type RateScope = 'club' | 'challenge';

const SCOPE_TABLES: Record<RateScope, { table: string; column: string }> = {
  club: { table: 'club_activity_point_conversion', column: 'club_id' },
  challenge: { table: 'challenge_activity_point_conversion', column: 'challenge_id' },
};

interface RateRow {
  activity_type: string;
  unit: string;
  rate: number;
}

const toRate = (r: RateRow): PointRate => ({
  activityType: r.activity_type,
  unit: r.unit,
  rate: r.rate,
});

/** The global `activity_point_conversion` table. */
export async function getGlobalRates(): Promise<PointRate[]> {
  const rows = await db.query<RateRow>(
    sql`SELECT activity_type, unit, rate FROM activity_point_conversion ORDER BY activity_type, unit`,
  );
  return rows.map(toRate);
}

/** A club's or challenge's own override table (empty when it uses the defaults). */
export async function getScopeRates(scope: RateScope, scopeId: string): Promise<PointRate[]> {
  const { table, column } = SCOPE_TABLES[scope];
  const rows = await db.query<RateRow>(sql`
    SELECT activity_type, unit, rate FROM ${sql.raw(table)}
    WHERE ${sql.raw(column)} = ${scopeId}
    ORDER BY activity_type, unit`);
  return rows.map(toRate);
}

/**
 * Rate tables to score with, most specific first: the club's or challenge's overrides (if a scope
 * is given), then the global table. `pointsFor` falls back to the vocabulary defaults after these.
 */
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

/** Replaces a club's or challenge's override table atomically. No permission checks: callers wrap it with their policy. */
export async function replaceRates(
  scope: RateScope,
  scopeId: string,
  rates: PointRate[],
): Promise<void> {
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
}
