import { apiFetch } from '@/lib/fetcher';
import type { PointRate, PointRateSettings, RateScope } from '@/features/points/model';

const ratesPath = (scope: RateScope, id: string) =>
  `/api/${scope === 'club' ? 'clubs' : 'challenges'}/${id}/point-rates`;

export const getPointRates = (scope: RateScope, id: string) =>
  apiFetch<PointRateSettings>(ratesPath(scope, id));

export const savePointRates = (scope: RateScope, id: string, rates: PointRate[]) =>
  apiFetch<PointRateSettings>(ratesPath(scope, id), { method: 'PUT', body: { rates } });
