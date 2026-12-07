import { apiFetch } from '@/lib/fetcher';
import type {
  Activity,
  ActivityComment,
  ActivityInput,
  ActivityListParams,
  ActivityPage,
  ActivityPatch,
  CommentInput,
  ReactionResult,
  ReactionType,
  SocialSummary,
} from '@/features/activities/model';

export const listActivities = (query: ActivityListParams = {}) =>
  apiFetch<ActivityPage>('/api/activities', { query });

export const createActivity = (input: ActivityInput) =>
  apiFetch<Activity>('/api/activities', { method: 'POST', body: input });

export const updateActivity = (id: string, patch: ActivityPatch) =>
  apiFetch<Activity>(`/api/activities/${id}`, { method: 'PATCH', body: patch });

export const deleteActivity = (id: string) =>
  apiFetch<null>(`/api/activities/${id}`, { method: 'DELETE' });

export const getSocialSummaries = (activityIds: string[]) =>
  apiFetch<Record<string, SocialSummary>>('/api/activities/batch/social', {
    method: 'POST',
    body: { activityIds },
  });

export const toggleReaction = (activityId: string, reactionType: ReactionType) =>
  apiFetch<ReactionResult>(`/api/activities/${activityId}/reactions`, {
    method: 'POST',
    body: { reactionType },
  });

export const listComments = (activityId: string) =>
  apiFetch<ActivityComment[]>(`/api/activities/${activityId}/comments`);

export const addComment = (activityId: string, input: CommentInput) =>
  apiFetch<ActivityComment>(`/api/activities/${activityId}/comments`, {
    method: 'POST',
    body: input,
  });

export const recordShare = (activityId: string) =>
  apiFetch<null>(`/api/activities/${activityId}/share`, { method: 'POST' });
