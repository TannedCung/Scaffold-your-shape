import 'server-only';
import { sql, type Sql } from '@/lib/db';
import { forbidden, notFound } from '@/lib/http';
import { isClubMemberSql } from '@/features/clubs/server/repo';
import {
  CHALLENGE_DEFAULTS,
  challengeStatus,
  isOpenForJoining,
  type ChallengeState,
} from '@/features/challenges/model';

// Product rules:
// - Drafts are visible to their creator only.
// - Otherwise a challenge is visible when it is public, when the viewer participates (they keep
//   access if it becomes private), or when it belongs to a club the viewer is a member of.
// - Only the creator may edit or delete a challenge or change its point rates; participants may
//   view the point rates.
// - Anyone who can see a challenge may join while it is open for joining (`isOpenForJoining`) and
//   not full, and may leave at any time. Routes enforce "signed in" with `auth: 'user'`.

const DRAFT: ChallengeState = 'draft';

/**
 * The challenges (aliased `c`) `viewerId` may see. Repo reads select it as `visible` and filter
 * lists by it, so the visibility rule changes here only.
 */
export function challengeVisibleTo(viewerId: string): Sql {
  return sql`(
    c.creator_id = ${viewerId}
    OR (c.status <> ${DRAFT} AND (
      COALESCE(c.is_public, ${CHALLENGE_DEFAULTS.isPublic})
      OR EXISTS (SELECT 1 FROM challenge_participants vp
                 WHERE vp.challenge_id = c.id AND vp.user_id = ${viewerId})
      OR ${isClubMemberSql(sql`c.club_id`, viewerId)})))`;
}

/** What the rules read from a challenge as loaded for the viewer (a `ChallengeRecord`). */
interface ChallengeFacts {
  /** `challengeVisibleTo` for the viewer the record was loaded for. */
  visible: boolean;
  creator: { id: string } | null;
  isParticipant: boolean;
  state: ChallengeState;
  startDate: string;
  endDate: string;
  maxParticipants: number | null;
  participantCount: number;
}

export function canEditChallenge(viewerId: string, c: ChallengeFacts): boolean {
  return c.creator?.id === viewerId;
}

export function canViewChallengeRates(viewerId: string, c: ChallengeFacts): boolean {
  return c.visible && (c.isParticipant || canEditChallenge(viewerId, c));
}

export function isFull(c: ChallengeFacts): boolean {
  return c.maxParticipants !== null && c.participantCount >= c.maxParticipants;
}

export function canJoinChallenge(c: ChallengeFacts, now = new Date()): boolean {
  return c.visible && !c.isParticipant && isOpenForJoining(challengeStatus(c, now)) && !isFull(c);
}

/** Throws 404 when the challenge is missing or hidden from the viewer. */
export function assertCanView<T extends ChallengeFacts>(c: T | null): asserts c is T {
  if (!c || !c.visible) throw notFound('Challenge not found');
}

/** Throws 404 when missing/hidden, 403 when the viewer is not the creator. */
export function assertCanEdit<T extends ChallengeFacts>(
  viewerId: string,
  c: T | null,
): asserts c is T {
  assertCanView(c);
  if (!canEditChallenge(viewerId, c)) throw forbidden('Only the creator can change this challenge');
}

/** Throws 404 when missing/hidden, 403 when the viewer may not see its point rates. */
export function assertCanViewRates<T extends ChallengeFacts>(
  viewerId: string,
  c: T | null,
): asserts c is T {
  assertCanView(c);
  if (!canViewChallengeRates(viewerId, c)) {
    throw forbidden("Only participants can see this challenge's point rates");
  }
}
