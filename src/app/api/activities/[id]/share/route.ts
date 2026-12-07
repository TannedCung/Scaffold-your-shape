import { z } from 'zod';
import { created, route } from '@/lib/http';
import { recordShare } from '@/features/activities/server/social';

export const POST = route(
  { auth: 'user', params: z.object({ id: z.guid() }) },
  async ({ user, params }) => {
    await recordShare(user.id, params.id);
    return created(null);
  },
);
