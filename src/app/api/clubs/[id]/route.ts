import { z } from 'zod';
import { route } from '@/lib/http';
import { ClubPatch } from '@/features/clubs/model';
import { deleteClub, getClub, updateClub } from '@/features/clubs/server/ops';

const params = z.object({ id: z.guid() });

export const GET = route({ auth: 'user', params }, ({ user, params }) =>
  getClub(user.id, params.id),
);

export const PATCH = route({ auth: 'user', params, body: ClubPatch }, ({ user, params, body }) =>
  updateClub(user.id, params.id, body),
);

export const DELETE = route({ auth: 'user', params }, async ({ user, params }) => {
  await deleteClub(user.id, params.id);
  return null;
});
