import { z } from 'zod';
import { created, route } from '@/lib/http';
import { ShareInput } from '@/features/activities/model';
import { recordShare } from '@/features/activities/server/social';

export const POST = route(
  { auth: 'user', params: z.object({ id: z.guid() }), body: ShareInput },
  async ({ user, params, body }) => {
    await recordShare(user.id, params.id, body.platform);
    return created(null);
  },
);
