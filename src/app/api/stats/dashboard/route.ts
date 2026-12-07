import { route } from '@/lib/http';
import { getDashboardStats } from '@/features/stats/server/stats';

export const GET = route({ auth: 'user' }, ({ user }) => getDashboardStats(user.id));
