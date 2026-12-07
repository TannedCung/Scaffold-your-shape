import { route } from '@/lib/http';
import { disconnectStrava } from '@/features/strava/server/oauth';

export const POST = route({ auth: 'user' }, async ({ user }) => {
  await disconnectStrava(user.id);
  return null;
});
