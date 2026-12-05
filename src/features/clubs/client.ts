import { apiFetch } from '@/lib/fetcher';
import type { ActivityPage } from '@/features/activities/model';
import type { LeaderboardEntry, PointRate } from '@/features/points/model';
import type {
  Club,
  ClubActivityQuery,
  ClubInput,
  ClubMember,
  ClubMemberPage,
  ClubPatch,
  ClubRole,
  ClubScope,
} from '@/features/clubs/model';

export const listClubs = (scope: ClubScope) => apiFetch<Club[]>('/api/clubs', { query: { scope } });

export const getClub = (id: string) => apiFetch<Club>(`/api/clubs/${id}`);

export const createClub = (input: ClubInput) =>
  apiFetch<Club>('/api/clubs', { method: 'POST', body: input });

export const updateClub = (id: string, patch: ClubPatch) =>
  apiFetch<Club>(`/api/clubs/${id}`, { method: 'PATCH', body: patch });

export const joinClub = (id: string) => apiFetch<Club>(`/api/clubs/${id}/join`, { method: 'POST' });

export const leaveClub = (id: string) =>
  apiFetch<Club>(`/api/clubs/${id}/join`, { method: 'DELETE' });

export const listMembers = (id: string, query: { limit?: number; offset?: number } = {}) =>
  apiFetch<ClubMemberPage>(`/api/clubs/${id}/members`, { query });

export const setMemberRole = (id: string, userId: string, role: ClubRole) =>
  apiFetch<ClubMember>(`/api/clubs/${id}/members/${encodeURIComponent(userId)}`, {
    method: 'PATCH',
    body: { role },
  });

export const removeMember = (id: string, userId: string) =>
  apiFetch<null>(`/api/clubs/${id}/members/${encodeURIComponent(userId)}`, { method: 'DELETE' });

export const listClubActivities = (id: string, query: ClubActivityQuery) =>
  apiFetch<ActivityPage>(`/api/clubs/${id}/activities`, { query });

export const getClubLeaderboard = (id: string, activityType: string) =>
  apiFetch<LeaderboardEntry[]>(`/api/clubs/${id}/leaderboard`, { query: { activityType } });

export const getClubPointRates = (id: string) =>
  apiFetch<PointRate[]>(`/api/clubs/${id}/point-rates`);

export const setClubPointRates = (id: string, rates: PointRate[]) =>
  apiFetch<PointRate[]>(`/api/clubs/${id}/point-rates`, { method: 'PUT', body: { rates } });
