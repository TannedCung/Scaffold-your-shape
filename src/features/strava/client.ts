import { apiFetch } from '@/lib/fetcher';
import type { StravaImportInput, StravaImportResult, StravaStatus } from '@/features/strava/model';

export const getStravaStatus = () => apiFetch<StravaStatus>('/api/strava/connection');

export const importFromStrava = (input: StravaImportInput) =>
  apiFetch<StravaImportResult>('/api/strava/import-activities', { method: 'POST', body: input });

export const disconnectStrava = () =>
  apiFetch<null>('/api/auth/strava/disconnect', { method: 'POST' });
