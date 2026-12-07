import { z } from 'zod';
import { route } from '@/lib/http';
import { ChallengeActivitiesQuery } from '@/features/challenges/model';
import { listChallengeActivities } from '@/features/challenges/server/ops';

export const GET = route(
  { auth: 'user', params: z.object({ id: z.guid() }), query: ChallengeActivitiesQuery },
  ({ user, params, query }) => listChallengeActivities(user.id, params.id, query),
);
