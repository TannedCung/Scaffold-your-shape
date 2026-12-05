'use client';

import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { nextOffset } from '@/lib/queryClient';
import * as api from '@/features/challenges/client';
import type {
  ChallengeInput,
  ChallengeListQuery,
  ChallengePatch,
} from '@/features/challenges/model';

// Challenge writes declare `domain: 'challenges'`. Lists and details carry the viewer's progress,
// and leaderboards and feeds are built from activities scored with point rates, so those queries
// also depend on 'activities' and 'points'.
const challengeKeys = {
  list: (query: ChallengeListQuery) => ['challenges', 'list', query] as const,
  detail: (id: string) => ['challenges', 'detail', id] as const,
  leaderboard: (id: string) => ['challenges', 'leaderboard', id] as const,
  activities: (id: string) => ['challenges', 'activities', id] as const,
};
const derived = { dependsOn: ['activities', 'points'] } as const;
const writes = { domain: 'challenges' } as const;

const ACTIVITY_FEED_PAGE = 5;

export function useChallenges(query: ChallengeListQuery = {}) {
  return useQuery({
    queryKey: challengeKeys.list(query),
    queryFn: () => api.listChallenges(query),
    placeholderData: keepPreviousData,
    meta: derived,
  });
}

export function useChallenge(id: string) {
  return useQuery({
    queryKey: challengeKeys.detail(id),
    queryFn: () => api.getChallenge(id),
    meta: derived,
  });
}

export function useChallengeLeaderboard(id: string) {
  return useQuery({
    queryKey: challengeKeys.leaderboard(id),
    queryFn: () => api.getChallengeLeaderboard(id),
    meta: derived,
  });
}

/** Participants' in-window activities, paged with "load more". */
export function useChallengeActivities(id: string) {
  return useInfiniteQuery({
    queryKey: challengeKeys.activities(id),
    queryFn: ({ pageParam }) =>
      api.listChallengeActivities(id, { limit: ACTIVITY_FEED_PAGE, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: nextOffset,
    meta: derived,
  });
}

export function useCreateChallenge() {
  return useMutation({
    mutationFn: (input: ChallengeInput) => api.createChallenge(input),
    meta: writes,
  });
}

export function useUpdateChallenge(id: string) {
  return useMutation({
    mutationFn: (patch: ChallengePatch) => api.updateChallenge(id, patch),
    meta: writes,
  });
}

export function useDeleteChallenge() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteChallenge(id),
    onSuccess: (_, id) => queryClient.removeQueries({ queryKey: challengeKeys.detail(id) }),
    meta: writes,
  });
}

export function useJoinChallenge(id: string) {
  return useMutation({ mutationFn: () => api.joinChallenge(id), meta: writes });
}

export function useLeaveChallenge(id: string) {
  return useMutation({ mutationFn: () => api.leaveChallenge(id), meta: writes });
}
