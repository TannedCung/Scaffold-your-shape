import { z } from 'zod';
import { route } from '@/lib/http';
import { ClubActivityQuery } from '@/features/clubs/model';
import { listClubActivities } from '@/features/clubs/server/ops';

const params = z.object({ id: z.guid() });

export const GET = route(
  { auth: 'user', params, query: ClubActivityQuery },
  ({ user, params, query }) => listClubActivities(user.id, params.id, query),
);
