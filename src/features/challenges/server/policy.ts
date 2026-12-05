import 'server-only';
import { forbidden, notFound } from '@/lib/http';
import { challengeStatus } from '@/features/challenges/model';
import type { ChallengeRecord } from '@/features/challenges/server/repo';

// Product rules:
// - Drafts are visible to their creator only.
// - Otherwise a challenge is visible when it is public, when the viewer participates (they keep
//   access if it becomes private), or when it belongs to a club the viewer is a member of.
// - Only the creator may edit or delete a challenge or change its point rates.
// - Anyone who can see a challenge may join while it is upcoming or active and not full, and may
//   leave at any time. Routes enforce "signed in" with `auth: 'user'`.

export function canViewChallenge(viewerId: string, c: ChallengeRecord): boolean {
  if (c.creatorId === viewerId) return true;
  if (c.state === 'draft') return false;
  return c.isPublic || c.isParticipant || c.inClub;
}

export function canEditChallenge(viewerId: string, c: ChallengeRecord): boolean {
  return c.creatorId === viewerId;
}

export function isFull(c: ChallengeRecord): boolean {
  return c.maxParticipants !== null && c.participantCount >= c.maxParticipants;
}

export function canJoinChallenge(viewerId: string, c: ChallengeRecord, now = new Date()): boolean {
  const status = challengeStatus(c, now);
  return (
    canViewChallenge(viewerId, c) &&
    !c.isParticipant &&
    (status === 'upcoming' || status === 'active') &&
    !isFull(c)
  );
}

/** Throws 404 when the challenge is missing or hidden from the viewer. */
export function assertCanView(
  viewerId: string,
  c: ChallengeRecord | null,
): asserts c is ChallengeRecord {
  if (!c || !canViewChallenge(viewerId, c)) throw notFound('Challenge not found');
}

/** Throws 404 when missing/hidden, 403 when the viewer is not the creator. */
export function assertCanEdit(
  viewerId: string,
  c: ChallengeRecord | null,
): asserts c is ChallengeRecord {
  assertCanView(viewerId, c);
  if (!canEditChallenge(viewerId, c)) throw forbidden('Only the creator can change this challenge');
}
