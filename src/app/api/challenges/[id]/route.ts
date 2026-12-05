import { z } from 'zod';
import { route } from '@/lib/http';
import { ChallengePatch } from '@/features/challenges/model';
import { deleteChallenge, getChallenge, updateChallenge } from '@/features/challenges/server/ops';

const params = z.object({ id: z.guid() });

export const GET = route({ auth: 'user', params }, ({ user, params }) =>
  getChallenge(user.id, params.id),
);

export const PATCH = route(
  { auth: 'user', params, body: ChallengePatch },
  ({ user, params, body }) => updateChallenge(user.id, params.id, body),
);

export const DELETE = route({ auth: 'user', params }, async ({ user, params }) => {
  await deleteChallenge(user.id, params.id);
  return null;
});
