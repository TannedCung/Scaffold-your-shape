import { z } from 'zod';
import { route } from '@/lib/http';
import { ReactionInput } from '@/features/activities/model';
import { toggleReaction } from '@/features/activities/server/social';

export const POST = route(
  { auth: 'user', params: z.object({ id: z.guid() }), body: ReactionInput },
  ({ user, params, body }) => toggleReaction(user.id, params.id, body.reactionType),
);
