import { route } from '@/lib/http';
import { getProfileStats } from '@/features/stats/server/stats';

// Own stats only: no screen shows another user's stats.
export const GET = route({ auth: 'user' }, ({ user }) => getProfileStats(user.id));
