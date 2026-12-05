import { z } from 'zod';
import { notFound, route } from '@/lib/http';
import { ActivityPatch } from '@/features/activities/model';
import { deleteActivity, getActivity, updateActivity } from '@/features/activities/server/ops';

const params = z.object({ id: z.guid() });

export const GET = route({ auth: 'user', params }, async ({ user, params }) => {
  const activity = await getActivity(user.id, params.id);
  if (!activity) throw notFound('Activity not found');
  return activity;
});

export const PATCH = route(
  { auth: 'user', params, body: ActivityPatch },
  ({ user, params, body }) => updateActivity(user.id, params.id, body),
);

export const DELETE = route({ auth: 'user', params }, async ({ user, params }) => {
  await deleteActivity(user.id, params.id);
  return null;
});
