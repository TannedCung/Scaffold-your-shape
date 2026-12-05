import { created, route } from '@/lib/http';
import { ActivityInput, ActivityListQuery } from '@/features/activities/model';
import { createActivity, listActivities } from '@/features/activities/server/ops';

export const GET = route({ auth: 'user', query: ActivityListQuery }, ({ user, query }) =>
  listActivities(user.id, query),
);

export const POST = route({ auth: 'user', body: ActivityInput }, async ({ user, body }) =>
  created(await createActivity(user.id, body)),
);
