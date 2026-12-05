import { apiFetch } from '@/lib/fetcher';
import type { StravaImportInput, StravaImportResult } from '@/features/strava/model';

export const importFromStrava = (input: StravaImportInput) =>
  apiFetch<StravaImportResult>('/api/strava/import-activities', { method: 'POST', body: input });

export const disconnectStrava = () =>
  apiFetch<null>('/api/auth/strava/disconnect', { method: 'POST' });
