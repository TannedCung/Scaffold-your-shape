import { z } from 'zod';
import { route } from '@/lib/http';
import { PointRatesInput } from '@/features/points/model';
import { getClubPointRates, setClubPointRates } from '@/features/clubs/server/ops';

const params = z.object({ id: z.guid() });

export const GET = route({ auth: 'user', params }, ({ user, params }) =>
  getClubPointRates(user.id, params.id),
);

export const PUT = route(
  { auth: 'user', params, body: PointRatesInput },
  ({ user, params, body }) => setClubPointRates(user.id, params.id, body.rates),
);
