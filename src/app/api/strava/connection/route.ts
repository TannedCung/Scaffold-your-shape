import { route } from '@/lib/http';
import { getStravaStatus } from '@/features/strava/server/repo';

export const GET = route({ auth: 'user' }, ({ user }) => getStravaStatus(user.id));
