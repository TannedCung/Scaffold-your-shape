'use client';

import { statsKeys } from '@/features/stats/hooks';
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import * as api from '@/features/clubs/client';
import { activityKeys } from '@/features/activities/hooks';
import type { PointRate } from '@/features/points/model';
import type { Club, ClubInput, ClubPatch, ClubRole, ClubScope } from '@/features/clubs/model';

export const clubKeys = {
  all: ['clubs'] as const,
  list: (scope: ClubScope) => ['clubs', 'list', scope] as const,
  detail: (id: string) => ['clubs', 'detail', id] as const,
  members: (id: string) => ['clubs', 'members', id] as const,
  leaderboard: (id: string, activityType: string) =>
    ['clubs', 'leaderboard', id, activityType] as const,
  rates: (id: string) => ['clubs', 'rates', id] as const,
};

// Under activityKeys.all so activity writes (which invalidate it) refresh the feed too.
const feedKey = (id: string, type: string) => [...activityKeys.all, 'club', id, type] as const;

export function useClubs(scope: ClubScope) {
  return useQuery({ queryKey: clubKeys.list(scope), queryFn: () => api.listClubs(scope) });
}

export function useClub(id: string) {
  return useQuery({ queryKey: clubKeys.detail(id), queryFn: () => api.getClub(id) });
}

export function useClubMembers(id: string, enabled = true) {
  return useQuery({
    queryKey: clubKeys.members(id),
    queryFn: () => api.listMembers(id),
    enabled,
  });
}

/** Members' activities paged with "load more". */
export function useClubActivityFeed(id: string, type: string, enabled = true) {
  const limit = 12;
  return useInfiniteQuery({
    queryKey: feedKey(id, type),
    queryFn: ({ pageParam }) => api.listClubActivities(id, { type, limit, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.items.length, 0);
      return loaded < last.total && last.items.length > 0 ? loaded : undefined;
    },
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useClubLeaderboard(id: string, activityType: string, enabled = true) {
  return useQuery({
    queryKey: clubKeys.leaderboard(id, activityType),
    queryFn: () => api.getClubLeaderboard(id, activityType),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useClubPointRates(id: string) {
  return useQuery({ queryKey: clubKeys.rates(id), queryFn: () => api.getClubPointRates(id) });
}

function useInvalidateClubs() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: clubKeys.all }),
      queryClient.invalidateQueries({ queryKey: [...activityKeys.all, 'club'] }),
      queryClient.invalidateQueries({ queryKey: statsKeys.all }),
    ]);
}

export function useCreateClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ClubInput) => api.createClub(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clubs', 'list'] }),
  });
}

export function useUpdateClub(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patch: ClubPatch) => api.updateClub(id, patch),
    onSuccess: (club: Club) => {
      queryClient.setQueryData(clubKeys.detail(id), club);
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ['clubs', 'list'] }),
        // Privacy changes who may see the member list.
        queryClient.invalidateQueries({ queryKey: clubKeys.members(id) }),
      ]);
    },
  });
}

/** Joining or leaving changes counts, lists, members, the feed and the leaderboard. */
export function useJoinClub() {
  const invalidate = useInvalidateClubs();
  return useMutation({ mutationFn: (id: string) => api.joinClub(id), onSuccess: invalidate });
}

export function useLeaveClub() {
  const invalidate = useInvalidateClubs();
  return useMutation({ mutationFn: (id: string) => api.leaveClub(id), onSuccess: invalidate });
}

export function useSetMemberRole(id: string) {
  const invalidate = useInvalidateClubs();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: ClubRole }) =>
      api.setMemberRole(id, userId, role),
    onSuccess: invalidate,
  });
}

export function useRemoveMember(id: string) {
  const invalidate = useInvalidateClubs();
  return useMutation({
    mutationFn: (userId: string) => api.removeMember(id, userId),
    onSuccess: invalidate,
  });
}

export function useSaveClubPointRates(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rates: PointRate[]) => api.setClubPointRates(id, rates),
    onSuccess: (rates) => {
      queryClient.setQueryData(clubKeys.rates(id), rates);
      return queryClient.invalidateQueries({ queryKey: ['clubs', 'leaderboard', id] });
    },
  });
}
