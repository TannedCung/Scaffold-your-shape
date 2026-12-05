'use client';

import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { nextOffset } from '@/lib/queryClient';
import * as api from '@/features/activities/client';
import type {
  ActivityInput,
  ActivityListParams,
  ActivityPatch,
  CommentInput,
  ReactionType,
} from '@/features/activities/model';

// Activity writes declare `domain: 'activities'`; views derived from activities elsewhere
// (leaderboards, progress, stats) list 'activities' in their `meta.dependsOn`.
const activityKeys = {
  all: ['activities'] as const,
  list: (query: ActivityListParams) => ['activities', 'list', query] as const,
  feed: (query: ActivityListParams) => ['activities', 'feed', query] as const,
  socialAll: ['activities', 'social'] as const,
  social: (ids: string[]) => ['activities', 'social', ids] as const,
  comments: (id: string) => ['activities', 'comments', id] as const,
};

/** One page of activities (the viewer's own, newest first). */
export function useActivities(query: ActivityListParams = {}) {
  return useQuery({
    queryKey: activityKeys.list(query),
    queryFn: () => api.listActivities(query),
    placeholderData: keepPreviousData,
  });
}

/** Activities paged with "load more". */
export function useActivityFeed(query: Omit<ActivityListParams, 'offset'> = {}) {
  return useInfiniteQuery({
    queryKey: activityKeys.feed(query),
    queryFn: ({ pageParam }) => api.listActivities({ ...query, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: nextOffset,
    placeholderData: keepPreviousData,
  });
}

export function useCreateActivity() {
  return useMutation({
    mutationFn: (input: ActivityInput) => api.createActivity(input),
    meta: { domain: 'activities' },
  });
}

export function useUpdateActivity() {
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: ActivityPatch }) =>
      api.updateActivity(id, patch),
    meta: { domain: 'activities' },
  });
}

export function useDeleteActivity() {
  return useMutation({
    mutationFn: (id: string) => api.deleteActivity(id),
    meta: { domain: 'activities' },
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

// Reactions, comments and shares only change social data, so they refresh just that.
function useInvalidateSocial() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: activityKeys.socialAll });
}

export function useToggleReaction(activityId: string) {
  const invalidateSocial = useInvalidateSocial();
  return useMutation({
    mutationFn: (reactionType: ReactionType) => api.toggleReaction(activityId, reactionType),
    onSuccess: invalidateSocial,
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
  const invalidateSocial = useInvalidateSocial();
  return useMutation({
    mutationFn: (input: CommentInput) => api.addComment(activityId, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: activityKeys.comments(activityId) }),
        invalidateSocial(),
      ]),
  });
}

export function useShareActivity(activityId: string) {
  const invalidateSocial = useInvalidateSocial();
  return useMutation({
    mutationFn: () => api.recordShare(activityId),
    onSuccess: invalidateSocial,
  });
}
