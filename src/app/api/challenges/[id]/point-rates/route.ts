import { z } from 'zod';
import { route } from '@/lib/http';
import { PointRatesInput } from '@/features/points/model';
import { getChallengePointRates, setChallengePointRates } from '@/features/challenges/server/ops';

const params = z.object({ id: z.guid() });

export const GET = route({ auth: 'user', params }, ({ user, params }) =>
  getChallengePointRates(user.id, params.id),
);

export const PUT = route(
  { auth: 'user', params, body: PointRatesInput },
  ({ user, params, body }) => setChallengePointRates(user.id, params.id, body.rates),
);
