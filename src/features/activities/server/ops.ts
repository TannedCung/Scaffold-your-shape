import 'server-only';
import { transaction } from '@/lib/db';
import { badRequest, notFound } from '@/lib/http';
import {
  ACTIVITY_TYPES,
  ANY_ACTIVITY_TYPE,
  normalizeActivity,
  parseActivityType,
} from '@/features/activities/vocabulary';
import {
  isUnitForActivityType,
  type Activity,
  type ActivityDetail,
  type ActivityImport,
  type ActivityInput,
  type ActivityPage,
  type ActivityPatch,
} from '@/features/activities/model';
import {
  deleteActivityRow,
  findActivity,
  findSegments,
  insertActivity,
  queryActivities,
  updateActivityFields,
  upsertImportedActivities,
  type ActivityFields,
  type ActivityRecord,
} from '@/features/activities/server/repo';
import { assertCanEditActivity, canEditActivity } from '@/features/activities/server/policy';
import { pointsFor } from '@/features/points/scoring';
import { getRateTables } from '@/features/points/server/rates';

const withFlags = (viewerId: string, record: ActivityRecord): Activity => ({
  ...record,
  canEdit: canEditActivity(viewerId, record.userId),
});

/** Validates the measure against the type and normalizes type/value/unit — the one place this happens. */
function toFields(input: ActivityInput): ActivityFields {
  if (!parseActivityType(input.type)) throw badRequest(`Unknown activity type '${input.type}'`);
  if (!isUnitForActivityType(input.type, input.unit)) {
    throw badRequest(`Invalid unit '${input.unit}' for activity type '${input.type}'`);
  }
  const { type, value, unit } = normalizeActivity(input);
  return {
    type,
    value,
    unit,
    name: input.name || ACTIVITY_TYPES[type].label,
    date: new Date(input.date).toISOString(),
    location: input.location || null,
    notes: input.notes || null,
  };
}

async function load(viewerId: string, id: string): Promise<Activity> {
  const record = await findActivity(id);
  if (!record) throw notFound('Activity not found');
  return withFlags(viewerId, record);
}

/** Creates an activity for `userId` (web form and MCP `log_activity`). */
export async function createActivity(userId: string, input: ActivityInput): Promise<Activity> {
  const id = await insertActivity(userId, toFields(input));
  return load(userId, id);
}

/** Applies an allow-listed patch; owner only. Type/value/unit are re-normalized together. */
export async function updateActivity(
  userId: string,
  id: string,
  patch: ActivityPatch,
): Promise<Activity> {
  await assertCanEditActivity(userId, id);
  const current = await load(userId, id);
  const fields = toFields({
    type: patch.type ?? current.type,
    name: patch.name ?? current.name,
    date: patch.date ?? current.date,
    value: patch.value ?? current.value,
    unit: patch.unit ?? current.unit,
    location: patch.location === undefined ? current.location : patch.location,
    notes: patch.notes === undefined ? current.notes : patch.notes,
  });
  await updateActivityFields(id, fields);
  return load(userId, id);
}

/** Deletes an activity; owner only. Reactions, comments and segments cascade in the DB. */
export async function deleteActivity(userId: string, id: string): Promise<void> {
  await assertCanEditActivity(userId, id);
  await deleteActivityRow(id);
}

/**
 * Imports external (Strava) activities for `userId`, upserting by `stravaId` in one transaction.
 * Unknown sport types fall back to "workout".
 */
export async function importActivities(
  userId: string,
  inputs: ActivityImport[],
): Promise<{ created: number; updated: number }> {
  if (inputs.length === 0) return { created: 0, updated: 0 };
  const normalized = inputs.map((a) => ({
    ...a,
    ...normalizeActivity(a),
    date: new Date(a.date).toISOString(),
  }));
  return transaction((tx) => upsertImportedActivities(tx, userId, normalized));
}

/** Filters for `listActivities`; with neither `userId` nor `userIds` it lists the viewer's own. */
export interface ListFilters {
  userId?: string;
  userIds?: string[];
  /** Any spelling; `ANY_ACTIVITY_TYPE` means all. */
  type?: string;
  /** Matches name, notes or type. */
  q?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
  order?: 'newest' | 'oldest';
}

const MAX_PAGE = 100;

/** A page of activities, newest first. Any signed-in viewer may list anyone's activities. */
export async function listActivities(viewerId: string, f: ListFilters = {}): Promise<ActivityPage> {
  let type;
  if (f.type && f.type !== ANY_ACTIVITY_TYPE) {
    type = parseActivityType(f.type);
    if (!type) throw badRequest(`Unknown activity type '${f.type}'`);
  }
  const { items, total } = await queryActivities({
    userIds: f.userIds ?? [f.userId ?? viewerId],
    type: type ?? undefined,
    query: f.q,
    from: f.from,
    to: f.to,
    limit: Math.min(Math.max(f.limit ?? 20, 1), MAX_PAGE),
    offset: Math.max(f.offset ?? 0, 0),
    order: f.order,
  });
  return { items: items.map((r) => withFlags(viewerId, r)), total };
}

/** Text search over the viewer's (or `filters.userId`'s) activities. */
export function searchActivities(
  viewerId: string,
  query: string,
  filters: Omit<ListFilters, 'q'> = {},
): Promise<ActivityPage> {
  return listActivities(viewerId, { ...filters, q: query });
}

/** One activity with segments and its points under the global rates; null if it does not exist. */
export async function getActivity(viewerId: string, id: string): Promise<ActivityDetail | null> {
  const record = await findActivity(id);
  if (!record) return null;
  const [segments, rateTables] = await Promise.all([findSegments(id), getRateTables()]);
  return {
    ...withFlags(viewerId, record),
    segments,
    points: pointsFor(record, rateTables),
  };
}
