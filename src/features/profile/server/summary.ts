import 'server-only';
import { resolveImageUrl } from '@/features/uploads/server/storage';
import type { UserSummary } from '@/features/profile/model';

/** Profile columns a query selected for showing a user (`profiles.id`, `.name`, `.avatar_url`). */
export interface ProfileRef {
  id: string;
  name: string | null;
  avatar: string | null;
}

const UNKNOWN_NAME = 'Unknown user';

/** How profiles are shown as users: name fallback and avatar URLs (each stored avatar resolved once). */
export async function toUserSummaries(refs: ProfileRef[]): Promise<UserSummary[]> {
  const distinct = [...new Set(refs.flatMap((r) => (r.avatar ? [r.avatar] : [])))];
  const urls = new Map(
    await Promise.all(distinct.map(async (v) => [v, await resolveImageUrl(v)] as const)),
  );
  return refs.map((r) => ({
    id: r.id,
    name: r.name ?? UNKNOWN_NAME,
    avatarUrl: r.avatar ? (urls.get(r.avatar) ?? null) : null,
  }));
}
