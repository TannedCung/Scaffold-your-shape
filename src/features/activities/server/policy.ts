import 'server-only';
import { forbidden, notFound } from '@/lib/http';
import { findActivityOwner } from '@/features/activities/server/repo';

// Product rule: any signed-in user may view any activity and react to, comment on or share it
// (social, club and challenge feeds show other people's activities); only the owner may edit or
// delete it. Routes enforce "signed in" with `auth: 'user'`.

/** Whether `viewerId` may edit or delete an activity owned by `ownerId`. */
export function canEditActivity(viewerId: string, ownerId: string): boolean {
  return viewerId === ownerId;
}

/** Throws 404 unless the activity exists (every signed-in user may view it). */
export async function assertCanViewActivity(activityId: string): Promise<void> {
  if (!(await findActivityOwner(activityId))) throw notFound('Activity not found');
}

/** Throws 404 if the activity does not exist, 403 if the viewer does not own it. */
export async function assertCanEditActivity(viewerId: string, activityId: string): Promise<void> {
  const ownerId = await findActivityOwner(activityId);
  if (!ownerId) throw notFound('Activity not found');
  if (!canEditActivity(viewerId, ownerId))
    throw forbidden('Only the owner can change this activity');
}
