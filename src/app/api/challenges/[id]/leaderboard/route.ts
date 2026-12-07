import { z } from 'zod';
import { route } from '@/lib/http';
import { getChallengeLeaderboard } from '@/features/challenges/server/ops';

export const GET = route({ auth: 'user', params: z.object({ id: z.guid() }) }, ({ user, params }) =>
  getChallengeLeaderboard(user.id, params.id),
);
