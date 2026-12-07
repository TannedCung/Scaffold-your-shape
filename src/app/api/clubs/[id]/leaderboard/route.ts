import { z } from 'zod';
import { route } from '@/lib/http';
import { ClubLeaderboardQuery } from '@/features/clubs/model';
import { getClubLeaderboard } from '@/features/clubs/server/ops';

const params = z.object({ id: z.guid() });

export const GET = route(
  { auth: 'user', params, query: ClubLeaderboardQuery },
  ({ user, params, query }) => getClubLeaderboard(user.id, params.id, query.activityType),
);
