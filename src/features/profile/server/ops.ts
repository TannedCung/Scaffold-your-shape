import 'server-only';
import type { SessionUser } from '@/lib/auth';
import { notFound } from '@/lib/http';
import type { ProfilePatch, ProfileView } from '@/features/profile/model';
import { ensureProfile, getProfileView, updateProfile } from '@/features/profile/server/repo';

// Profiles are created at sign-in (NextAuth signIn event). Sessions issued before that
// existed, or a sign-in whose provisioning failed, get theirs here instead.
async function provisioned<T>(user: SessionUser, read: () => Promise<T | null>): Promise<T> {
  const existing = await read();
  if (existing) return existing;
  await ensureProfile(user);
  const created = await read();
  if (!created) throw notFound('Profile not found');
  return created;
}

export const getCurrentProfile = (user: SessionUser): Promise<ProfileView> =>
  provisioned(user, () => getProfileView(user.id));

export const editCurrentProfile = (user: SessionUser, patch: ProfilePatch): Promise<ProfileView> =>
  provisioned(user, () => updateProfile(user.id, patch));
