import { z } from 'zod';
import { route } from '@/lib/http';
import { ActivityPatch } from '@/features/activities/model';
import { deleteActivity, updateActivity } from '@/features/activities/server/ops';

const params = z.object({ id: z.guid() });

export const PATCH = route(
  { auth: 'user', params, body: ActivityPatch },
  ({ user, params, body }) => updateActivity(user.id, params.id, body),
);

export const DELETE = route({ auth: 'user', params }, async ({ user, params }) => {
  await deleteActivity(user.id, params.id);
  return null;
});
