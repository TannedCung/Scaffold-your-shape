'use client';

import { statsKeys } from '@/features/stats/hooks';
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import * as api from '@/features/challenges/client';
import type { PointRate } from '@/features/points/model';
import type {
  ChallengeInput,
  ChallengeListQuery,
  ChallengePatch,
} from '@/features/challenges/model';

// Activity writes invalidate every query (features/activities/hooks), which covers challenge
// progress, leaderboards and feeds; challenge writes invalidate `challengeKeys.all`.
export const challengeKeys = {
  all: ['challenges'] as const,
  list: (query: ChallengeListQuery) => ['challenges', 'list', query] as const,
  detail: (id: string) => ['challenges', 'detail', id] as const,
  leaderboard: (id: string) => ['challenges', 'leaderboard', id] as const,
  activities: (id: string) => ['challenges', 'activities', id] as const,
  pointRates: (id: string) => ['challenges', 'point-rates', id] as const,
};

export function useChallenges(query: ChallengeListQuery = {}) {
  return useQuery({
    queryKey: challengeKeys.list(query),
    queryFn: () => api.listChallenges(query),
    placeholderData: keepPreviousData,
  });
}

export function useChallenge(id: string) {
  return useQuery({ queryKey: challengeKeys.detail(id), queryFn: () => api.getChallenge(id) });
}

export function useChallengeLeaderboard(id: string) {
  return useQuery({
    queryKey: challengeKeys.leaderboard(id),
    queryFn: () => api.getChallengeLeaderboard(id),
  });
}

/** Participants' in-window activities, paged with "load more". */
export function useChallengeActivities(id: string, limit = 5) {
  return useInfiniteQuery({
    queryKey: [...challengeKeys.activities(id), limit],
    queryFn: ({ pageParam }) => api.listChallengeActivities(id, { limit, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.items.length, 0);
      return loaded < last.total && last.items.length > 0 ? loaded : undefined;
    },
  });
}

export function useChallengePointRates(id: string) {
  return useQuery({
    queryKey: challengeKeys.pointRates(id),
    queryFn: () => api.getChallengePointRates(id),
  });
}

function useInvalidateChallenges() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: challengeKeys.all }),
      queryClient.invalidateQueries({ queryKey: statsKeys.all }),
    ]);
}

export function useCreateChallenge() {
  const invalidate = useInvalidateChallenges();
  return useMutation({
    mutationFn: (input: ChallengeInput) => api.createChallenge(input),
    onSuccess: invalidate,
  });
}

export function useUpdateChallenge(id: string) {
  const invalidate = useInvalidateChallenges();
  return useMutation({
    mutationFn: (patch: ChallengePatch) => api.updateChallenge(id, patch),
    onSuccess: invalidate,
  });
}

export function useDeleteChallenge() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteChallenge(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: challengeKeys.detail(id) });
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: challengeKeys.all }),
        queryClient.invalidateQueries({ queryKey: statsKeys.all }),
      ]);
    },
  });
}

export function useJoinChallenge(id: string) {
  const invalidate = useInvalidateChallenges();
  return useMutation({ mutationFn: () => api.joinChallenge(id), onSuccess: invalidate });
}

export function useLeaveChallenge(id: string) {
  const invalidate = useInvalidateChallenges();
  return useMutation({ mutationFn: () => api.leaveChallenge(id), onSuccess: invalidate });
}

export function useSetChallengePointRates(id: string) {
  const invalidate = useInvalidateChallenges();
  return useMutation({
    mutationFn: (rates: PointRate[]) => api.setChallengePointRates(id, rates),
    onSuccess: invalidate,
  });
}
