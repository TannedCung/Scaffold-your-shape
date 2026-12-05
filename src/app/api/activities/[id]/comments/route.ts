import { z } from 'zod';
import { created, route } from '@/lib/http';
import { CommentInput } from '@/features/activities/model';
import { addComment, listComments } from '@/features/activities/server/social';

const params = z.object({ id: z.guid() });

export const GET = route(
  {
    auth: 'user',
    params,
    query: z.object({ limit: z.coerce.number().int().min(1).max(100).default(50) }),
  },
  ({ user, params, query }) => listComments(user.id, params.id, query.limit),
);

export const POST = route(
  { auth: 'user', params, body: CommentInput },
  async ({ user, params, body }) => created(await addComment(user.id, params.id, body)),
);
