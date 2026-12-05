import { apiFetch } from '@/lib/fetcher';
import type { ActivityPage } from '@/features/activities/model';
import type { PointRate } from '@/features/points/model';
import type {
  Challenge,
  ChallengeActivitiesQuery,
  ChallengeInput,
  ChallengeListQuery,
  ChallengePatch,
  ChallengeStanding,
  JoinResult,
} from '@/features/challenges/model';

export const listChallenges = (query: ChallengeListQuery = {}) =>
  apiFetch<Challenge[]>('/api/challenges', { query });

export const getChallenge = (id: string) => apiFetch<Challenge>(`/api/challenges/${id}`);

export const createChallenge = (input: ChallengeInput) =>
  apiFetch<Challenge>('/api/challenges', { method: 'POST', body: input });

export const updateChallenge = (id: string, patch: ChallengePatch) =>
  apiFetch<Challenge>(`/api/challenges/${id}`, { method: 'PATCH', body: patch });

export const deleteChallenge = (id: string) =>
  apiFetch<null>(`/api/challenges/${id}`, { method: 'DELETE' });

export const joinChallenge = (id: string) =>
  apiFetch<JoinResult>(`/api/challenges/${id}/join`, { method: 'POST' });

export const leaveChallenge = (id: string) =>
  apiFetch<JoinResult>(`/api/challenges/${id}/join`, { method: 'DELETE' });

export const getChallengeLeaderboard = (id: string) =>
  apiFetch<ChallengeStanding[]>(`/api/challenges/${id}/leaderboard`);

export const listChallengeActivities = (id: string, query: ChallengeActivitiesQuery = {}) =>
  apiFetch<ActivityPage>(`/api/challenges/${id}/activities`, { query });

export const getChallengePointRates = (id: string) =>
  apiFetch<PointRate[]>(`/api/challenges/${id}/point-rates`);

export const setChallengePointRates = (id: string, rates: PointRate[]) =>
  apiFetch<PointRate[]>(`/api/challenges/${id}/point-rates`, { method: 'PUT', body: { rates } });
