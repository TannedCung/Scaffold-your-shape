'use client';

import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { nextOffset } from '@/lib/queryClient';
import * as api from '@/features/clubs/client';
import type { ActivityType } from '@/features/activities/vocabulary';
import type { ClubInput, ClubPatch, ClubRole, ClubScope } from '@/features/clubs/model';

// Club writes declare `domain: 'clubs'`. Members and leaderboards embed user summaries, so they
// depend on 'profile'; the feed and the leaderboard are built from members' activities (scored
// with point rates), so they also depend on 'activities' and 'points'.
const clubKeys = {
  list: (scope: ClubScope, q: string) => ['clubs', 'list', scope, q] as const,
  detail: (id: string) => ['clubs', 'detail', id] as const,
  members: (id: string) => ['clubs', 'members', id] as const,
  feed: (id: string, type: ActivityType | null) => ['clubs', 'feed', id, type] as const,
  leaderboard: (id: string, activityType: ActivityType | null) =>
    ['clubs', 'leaderboard', id, activityType] as const,
};
/** What only members may read (prefixes cover every feed/leaderboard filter). */
const membersOnly = (id: string) =>
  [clubKeys.members(id), ['clubs', 'feed', id], ['clubs', 'leaderboard', id]] as const;
const withUsers = { dependsOn: ['profile'] } as const;
const derived = { dependsOn: ['activities', 'points', 'profile'] } as const;
const writes = { domain: 'clubs' } as const;

/** Every club, or the viewer's (`mine`), matching the optional search text on the server. */
export function useClubs(scope: ClubScope, q = '') {
  return useQuery({
    queryKey: clubKeys.list(scope, q),
    queryFn: () => api.listClubs(scope, q || undefined),
    placeholderData: keepPreviousData,
  });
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
    meta: withUsers,
  });
}

/** Members' activities paged with "load more"; a null `type` lists every type. */
export function useClubActivityFeed(id: string, type: ActivityType | null) {
  return useInfiniteQuery({
    queryKey: clubKeys.feed(id, type),
    queryFn: ({ pageParam }) => api.listClubActivities(id, { type, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: nextOffset,
    placeholderData: keepPreviousData,
    meta: derived,
  });
}

export function useClubLeaderboard(id: string, activityType: ActivityType | null) {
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

// Delete and leave drop the queries the viewer can no longer read before the domain refresh
// runs, so it does not refetch them into 403/404s.
export function useDeleteClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.deleteClub(id);
      for (const queryKey of [clubKeys.detail(id), ...membersOnly(id)]) {
        queryClient.removeQueries({ queryKey });
      }
    },
    meta: writes,
  });
}

export function useJoinClub() {
  return useMutation({ mutationFn: (id: string) => api.joinClub(id), meta: writes });
}

export function useLeaveClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const club = await api.leaveClub(id);
      for (const queryKey of membersOnly(id)) queryClient.removeQueries({ queryKey });
      return club;
    },
    meta: writes,
  });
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
