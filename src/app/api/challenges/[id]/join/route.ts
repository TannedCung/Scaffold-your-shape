import { z } from 'zod';
import { route } from '@/lib/http';
import { joinChallenge, leaveChallenge } from '@/features/challenges/server/ops';

const params = z.object({ id: z.guid() });

export const POST = route({ auth: 'user', params }, ({ user, params }) =>
  joinChallenge(user.id, params.id),
);

export const DELETE = route({ auth: 'user', params }, ({ user, params }) =>
  leaveChallenge(user.id, params.id),
);
