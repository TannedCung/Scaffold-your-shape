import { z } from 'zod';
import { route } from '@/lib/http';
import { joinClub, leaveClub } from '@/features/clubs/server/ops';

const params = z.object({ id: z.guid() });

export const POST = route({ auth: 'user', params }, ({ user, params }) =>
  joinClub(user.id, params.id),
);

export const DELETE = route({ auth: 'user', params }, ({ user, params }) =>
  leaveClub(user.id, params.id),
);
