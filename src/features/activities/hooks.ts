'use client';

import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import * as api from '@/features/activities/client';
import type {
  ActivityInput,
  ActivityListQuery,
  ActivityPatch,
  CommentInput,
  ReactionType,
  SharePlatform,
} from '@/features/activities/model';

/** Query keys for activity data; other features may invalidate `activityKeys.all`. */
export const activityKeys = {
  all: ['activities'] as const,
  list: (query: ActivityListQuery) => ['activities', 'list', query] as const,
  feed: (query: ActivityListQuery) => ['activities', 'feed', query] as const,
  detail: (id: string) => ['activities', 'detail', id] as const,
  social: (ids: string[]) => ['activities', 'social', ids] as const,
  comments: (id: string) => ['activities', 'comments', id] as const,
};

/** One page of activities (defaults to the viewer's own, newest first). */
export function useActivities(query: ActivityListQuery = {}) {
  return useQuery({
    queryKey: activityKeys.list(query),
    queryFn: () => api.listActivities(query),
    placeholderData: keepPreviousData,
  });
}

/** Activities paged with "load more". */
export function useActivityFeed(query: Omit<ActivityListQuery, 'offset'> = {}) {
  const limit = query.limit ?? 20;
  return useInfiniteQuery({
    queryKey: activityKeys.feed(query),
    queryFn: ({ pageParam }) => api.listActivities({ ...query, limit, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.items.length, 0);
      return loaded < last.total && last.items.length > 0 ? loaded : undefined;
    },
    placeholderData: keepPreviousData,
  });
}

// Activity changes feed every derived view (club/challenge leaderboards and progress, stats),
// whose keys live in other features, so a write invalidates all cached queries.
function useInvalidateAll() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries();
}

export function useCreateActivity() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: (input: ActivityInput) => api.createActivity(input),
    onSuccess: invalidate,
  });
}

export function useUpdateActivity() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: ActivityPatch }) =>
      api.updateActivity(id, patch),
    onSuccess: invalidate,
  });
}

export function useDeleteActivity() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: (id: string) => api.deleteActivity(id),
    onSuccess: invalidate,
  });
}

/** Social summaries for a set of activities, fetched in one request. */
export function useSocialSummaries(activityIds: string[], enabled = true) {
  const ids = [...activityIds].sort();
  return useQuery({
    queryKey: activityKeys.social(ids),
    queryFn: () => api.getSocialSummaries(ids),
    enabled: enabled && ids.length > 0,
    placeholderData: keepPreviousData,
  });
}

const invalidateSocial = (queryClient: ReturnType<typeof useQueryClient>) =>
  queryClient.invalidateQueries({ queryKey: ['activities', 'social'] });

export function useToggleReaction(activityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reactionType: ReactionType) => api.toggleReaction(activityId, reactionType),
    onSuccess: () => invalidateSocial(queryClient),
  });
}

export function useComments(activityId: string, enabled: boolean) {
  return useQuery({
    queryKey: activityKeys.comments(activityId),
    queryFn: () => api.listComments(activityId),
    enabled,
  });
}

export function useAddComment(activityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CommentInput) => api.addComment(activityId, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: activityKeys.comments(activityId) }),
        invalidateSocial(queryClient),
      ]),
  });
}

export function useShareActivity(activityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (platform: SharePlatform) => api.recordShare(activityId, platform),
    onSuccess: () => invalidateSocial(queryClient),
  });
}
