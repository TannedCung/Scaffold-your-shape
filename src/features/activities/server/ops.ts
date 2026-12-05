import 'server-only';
import { transaction } from '@/lib/db';
import { forbidden, notFound } from '@/lib/http';
import { ACTIVITY_TYPES, normalizeActivity } from '@/features/activities/vocabulary';
import {
  ACTIVITY_PAGE_SIZE,
  ActivityInput,
  MAX_ACTIVITY_PAGE,
  type Activity,
  type ActivityDetail,
  type ActivityImport,
  type ActivityPage,
  type ActivityPatch,
} from '@/features/activities/model';
import {
  deleteActivityRow,
  findActivity,
  findActivityOwner,
  findSegments,
  insertActivity,
  queryActivities,
  updateActivityFields,
  upsertImportedActivities,
  type ActivityFields,
  type ActivityFilters,
  type ActivityRecord,
} from '@/features/activities/server/repo';
import { canEditActivity } from '@/features/activities/server/policy';
import { pointsFor } from '@/features/points/scoring';
import { getRateTables } from '@/features/points/server/rates';

const withFlags = (viewerId: string, record: ActivityRecord): Activity => ({
  ...record,
  canEdit: canEditActivity(viewerId, record.userId),
});

/** Throws 404 unless the viewer can see the activity. */
export async function assertCanViewActivity(viewerId: string, activityId: string): Promise<void> {
  if (!(await findActivityOwner(viewerId, activityId))) throw notFound('Activity not found');
}

/** Throws 404 if the viewer cannot see the activity, 403 if they do not own it. */
async function assertCanEditActivity(viewerId: string, activityId: string): Promise<void> {
  const ownerId = await findActivityOwner(viewerId, activityId);
  if (!ownerId) throw notFound('Activity not found');
  if (!canEditActivity(viewerId, ownerId)) {
    throw forbidden('Only the owner can change this activity');
  }
}

/** Normalizes type/value/unit (already validated by `ActivityInput`) into stored columns. */
function toFields(input: ActivityInput): ActivityFields {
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
  const record = await findActivity(viewerId, id);
  if (!record) throw notFound('Activity not found');
  return withFlags(viewerId, record);
}

export async function createActivity(userId: string, input: ActivityInput): Promise<Activity> {
  const id = await insertActivity(userId, toFields(input));
  return load(userId, id);
}

/** Applies an allow-listed patch; owner only. The merged activity is re-validated as a whole. */
export async function updateActivity(
  userId: string,
  id: string,
  patch: ActivityPatch,
): Promise<Activity> {
  await assertCanEditActivity(userId, id);
  const current = await load(userId, id);
  const merged = ActivityInput.parse({
    type: patch.type ?? current.type,
    name: patch.name ?? current.name,
    date: patch.date ?? current.date,
    value: patch.value ?? current.value,
    unit: patch.unit ?? current.unit,
    location: patch.location === undefined ? current.location : patch.location,
    notes: patch.notes === undefined ? current.notes : patch.notes,
  });
  await updateActivityFields(id, toFields(merged));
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

/**
 * A page of activities, newest first; the viewer's own unless `userIds` is given. Server callers
 * (MCP, clubs, challenges) skip the HTTP schema, so the page bounds are applied here too.
 */
export async function listActivities(
  viewerId: string,
  f: ActivityFilters = {},
): Promise<ActivityPage> {
  const { items, total } = await queryActivities(viewerId, {
    ...f,
    limit: Math.min(Math.max(f.limit ?? ACTIVITY_PAGE_SIZE, 1), MAX_ACTIVITY_PAGE),
    offset: Math.max(f.offset ?? 0, 0),
  });
  return { items: items.map((r) => withFlags(viewerId, r)), total };
}

/** One activity with segments and its points under the global rates; null if the viewer cannot see it. */
export async function getActivity(viewerId: string, id: string): Promise<ActivityDetail | null> {
  const record = await findActivity(viewerId, id);
  if (!record) return null;
  const [segments, rateTables] = await Promise.all([findSegments(id), getRateTables()]);
  return {
    ...withFlags(viewerId, record),
    segments,
    points: pointsFor(record, rateTables),
  };
}
