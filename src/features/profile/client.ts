import { apiFetch } from '@/lib/fetcher';
import type { ProfilePatch, ProfileView } from '@/features/profile/model';

export const getCurrentProfile = () => apiFetch<ProfileView>('/api/profiles');

export const updateCurrentProfile = (patch: ProfilePatch) =>
  apiFetch<ProfileView>('/api/profiles', { method: 'PUT', body: patch });
