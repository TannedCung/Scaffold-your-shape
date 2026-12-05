'use client';

import { keepPreviousData, useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import { nextOffset } from '@/lib/queryClient';
import * as api from '@/features/clubs/client';
import type { ActivityTypeFilter } from '@/features/activities/vocabulary';
import type { z } from 'zod';
import type { ClubInput, ClubPatch, ClubRole, ClubScope } from '@/features/clubs/model';

type TypeFilter = z.input<typeof ActivityTypeFilter>;

// Club writes declare `domain: 'clubs'`. The feed and the leaderboard are built from members'
// activities (scored with point rates), so they also depend on 'activities' and 'points'.
const clubKeys = {
  list: (scope: ClubScope) => ['clubs', 'list', scope] as const,
  detail: (id: string) => ['clubs', 'detail', id] as const,
  members: (id: string) => ['clubs', 'members', id] as const,
  feed: (id: string, type: TypeFilter) => ['clubs', 'feed', id, type] as const,
  leaderboard: (id: string, activityType: TypeFilter) =>
    ['clubs', 'leaderboard', id, activityType] as const,
};
const derived = { dependsOn: ['activities', 'points'] } as const;
const writes = { domain: 'clubs' } as const;

export function useClubs(scope: ClubScope) {
  return useQuery({ queryKey: clubKeys.list(scope), queryFn: () => api.listClubs(scope) });
}

export function useClub(id: string) {
  return useQuery({ queryKey: clubKeys.detail(id), queryFn: () => api.getClub(id) });
}

/** Members in join order; `fetchNextPage` loads the next page into the same list. */
export function useClubMembers(id: string) {
  return useInfiniteQuery({
    queryKey: clubKeys.members(id),
    queryFn: ({ pageParam }) => api.listMembers(id, { offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: nextOffset,
    select: (data) => ({
      items: data.pages.flatMap((p) => p.items),
      total: data.pages[0]?.total ?? 0,
    }),
  });
}

/** Members' activities paged with "load more". */
export function useClubActivityFeed(id: string, type: TypeFilter) {
  return useInfiniteQuery({
    queryKey: clubKeys.feed(id, type),
    queryFn: ({ pageParam }) => api.listClubActivities(id, { type, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: nextOffset,
    placeholderData: keepPreviousData,
    meta: derived,
  });
}

export function useClubLeaderboard(id: string, activityType: TypeFilter) {
  return useQuery({
    queryKey: clubKeys.leaderboard(id, activityType),
    queryFn: () => api.getClubLeaderboard(id, activityType),
    placeholderData: keepPreviousData,
    meta: derived,
  });
}

export function useCreateClub() {
  return useMutation({ mutationFn: (input: ClubInput) => api.createClub(input), meta: writes });
}

export function useUpdateClub(id: string) {
  return useMutation({ mutationFn: (patch: ClubPatch) => api.updateClub(id, patch), meta: writes });
}

export function useJoinClub() {
  return useMutation({ mutationFn: (id: string) => api.joinClub(id), meta: writes });
}

export function useLeaveClub() {
  return useMutation({ mutationFn: (id: string) => api.leaveClub(id), meta: writes });
}

export function useSetMemberRole(id: string) {
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: ClubRole }) =>
      api.setMemberRole(id, userId, role),
    meta: writes,
  });
}

export function useRemoveMember(id: string) {
  return useMutation({
    mutationFn: (userId: string) => api.removeMember(id, userId),
    meta: writes,
  });
}
