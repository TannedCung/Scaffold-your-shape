import { apiFetch } from '@/lib/fetcher';
import {
  RATE_SCOPES,
  type PointRate,
  type PointRateSettings,
  type RateScope,
} from '@/features/points/model';

const ratesPath = (scope: RateScope, id: string) =>
  `/api/${RATE_SCOPES[scope].apiSegment}/${id}/point-rates`;

export const getPointRates = (scope: RateScope, id: string) =>
  apiFetch<PointRateSettings>(ratesPath(scope, id));

export const savePointRates = (scope: RateScope, id: string, rates: PointRate[]) =>
  apiFetch<PointRateSettings>(ratesPath(scope, id), { method: 'PUT', body: { rates } });
