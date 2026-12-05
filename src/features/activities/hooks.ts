'use client';

import { keepPreviousData, useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import { nextOffset } from '@/lib/queryClient';
import * as api from '@/features/activities/client';
import type {
  ActivityInput,
  ActivityListParams,
  ActivityPatch,
  CommentInput,
  ReactionType,
} from '@/features/activities/model';

// Reactions, comments and shares are the 'social' domain, so they refresh without refetching
// activity lists. Activities, reactions and comments embed user summaries (profile).
const activityKeys = {
  list: (query: ActivityListParams) => ['activities', 'list', query] as const,
  feed: (query: ActivityListParams) => ['activities', 'feed', query] as const,
  social: (ids: string[]) => ['social', 'summaries', ids] as const,
  comments: (id: string) => ['social', 'comments', id] as const,
};
const embedsUsers = { dependsOn: ['profile'] } as const;

/** One page of activities (the viewer's own, newest first). */
export function useActivities(query: ActivityListParams = {}) {
  return useQuery({
    queryKey: activityKeys.list(query),
    queryFn: () => api.listActivities(query),
    placeholderData: keepPreviousData,
    meta: embedsUsers,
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
    meta: embedsUsers,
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
    meta: embedsUsers,
  });
}

export function useToggleReaction(activityId: string) {
  return useMutation({
    mutationFn: (reactionType: ReactionType) => api.toggleReaction(activityId, reactionType),
    meta: { domain: 'social' },
  });
}

export function useComments(activityId: string, enabled: boolean) {
  return useQuery({
    queryKey: activityKeys.comments(activityId),
    queryFn: () => api.listComments(activityId),
    enabled,
    meta: embedsUsers,
  });
}

export function useAddComment(activityId: string) {
  return useMutation({
    mutationFn: (input: CommentInput) => api.addComment(activityId, input),
    meta: { domain: 'social' },
  });
}

export function useShareActivity(activityId: string) {
  return useMutation({
    mutationFn: () => api.recordShare(activityId),
    meta: { domain: 'social' },
  });
}
