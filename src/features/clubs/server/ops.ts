import 'server-only';
import type { z } from 'zod';
import { db, transaction } from '@/lib/db';
import { badRequest, conflict, notFound } from '@/lib/http';
import type { ActivityType } from '@/features/activities/vocabulary';
import type { ActivityPage } from '@/features/activities/model';
import { listActivities } from '@/features/activities/server/ops';
import type { LeaderboardEntry, PointRate, PointRateSettings } from '@/features/points/model';
import { pointsFor } from '@/features/points/scoring';
import { rankParticipants } from '@/features/points/server/leaderboard';
import { getPointRateSettings, getRateTables, replaceRates } from '@/features/points/server/rates';
import {
  CREATOR_ROLE,
  JOINED_ROLE,
  MAX_CLUB_PAGE,
  type Club,
  type ClubActivityQuery,
  type ClubInput,
  type ClubMember,
  type ClubMemberPage,
  type ClubPatch,
  type ClubRole,
  type ClubScope,
} from '@/features/clubs/model';
import {
  deleteClubRow,
  deleteMember,
  findMember,
  findRole,
  insertClub,
  insertMember,
  lockClub,
  memberIds,
  queryClubs,
  queryMembers,
  updateClubFields,
  updateMemberRole,
} from '@/features/clubs/server/repo';
import {
  assertCanDelete,
  assertCanEditRates,
  assertCanManage,
  assertCanRemove,
  assertCanViewMembers,
  assertCanViewRates,
  assertKeepsAManager,
  assertInsider,
  loadClub,
  toClubView,
} from '@/features/clubs/server/policy';

/** One page (at most `MAX_CLUB_PAGE`) of every club, or of the viewer's, optionally filtered. */
export async function listClubs(
  viewerId: string,
  scope: ClubScope,
  {
    q,
    isPrivate,
    limit = MAX_CLUB_PAGE,
    offset = 0,
  }: { q?: string; isPrivate?: boolean; limit?: number; offset?: number } = {},
): Promise<Club[]> {
  const clubs = await queryClubs(viewerId, {
    mineOnly: scope === 'mine',
    q,
    isPrivate,
    limit: Math.min(limit, MAX_CLUB_PAGE),
    offset,
  });
  return clubs.map((c) => toClubView(c, viewerId));
}

/** Every club the user belongs to, unpaged (for aggregates such as stats). */
export async function listMemberships(userId: string): Promise<Club[]> {
  const clubs = await queryClubs(userId, { mineOnly: true, limit: null, offset: 0 });
  return clubs.map((c) => toClubView(c, userId));
}

export async function getClub(viewerId: string, clubId: string): Promise<Club> {
  return toClubView(await loadClub(clubId, viewerId), viewerId);
}

/** Creates the club and the creator's admin membership together. */
export async function createClub(userId: string, input: ClubInput): Promise<Club> {
  const id = await transaction(async (tx) => {
    const clubId = await insertClub(tx, userId, input);
    await insertMember(tx, clubId, userId, CREATOR_ROLE);
    return clubId;
  });
  return getClub(userId, id);
}

export async function updateClub(userId: string, clubId: string, patch: ClubPatch): Promise<Club> {
  await assertCanManage(clubId, userId);
  await updateClubFields(clubId, patch);
  return getClub(userId, clubId);
}

export async function deleteClub(userId: string, clubId: string): Promise<void> {
  await assertCanDelete(clubId, userId);
  await deleteClubRow(clubId);
}

export async function joinClub(userId: string, clubId: string): Promise<Club> {
  await loadClub(clubId, userId);
  if (!(await insertMember(db, clubId, userId, JOINED_ROLE))) {
    throw conflict('Already a member of this club');
  }
  return getClub(userId, clubId);
}

export async function leaveClub(userId: string, clubId: string): Promise<Club> {
  await removeMember(userId, clubId, userId);
  return getClub(userId, clubId);
}

/** Removes `targetId` from the club (the viewer themselves, or anyone for a manager). */
export async function removeMember(
  viewerId: string,
  clubId: string,
  targetId: string,
): Promise<void> {
  await assertCanRemove(clubId, viewerId, targetId);
  await transaction(async (tx) => {
    await lockClub(tx, clubId);
    const role = await findRole(tx, clubId, targetId);
    if (!role) {
      throw viewerId === targetId
        ? badRequest('Not a member of this club')
        : notFound('Member not found');
    }
    await assertKeepsAManager(tx, clubId, role, null);
    await deleteMember(tx, clubId, targetId);
  });
}

export async function setMemberRole(
  viewerId: string,
  clubId: string,
  targetId: string,
  role: ClubRole,
): Promise<ClubMember> {
  await assertCanManage(clubId, viewerId);
  await transaction(async (tx) => {
    await lockClub(tx, clubId);
    const current = await findRole(tx, clubId, targetId);
    if (!current) throw notFound('Member not found');
    if (current === role) return;
    await assertKeepsAManager(tx, clubId, current, role);
    await updateMemberRole(tx, clubId, targetId, role);
  });
  const member = await findMember(clubId, targetId);
  if (!member) throw notFound('Member not found');
  return member;
}

export async function listMembers(
  viewerId: string,
  clubId: string,
  page: { limit: number; offset: number },
): Promise<ClubMemberPage> {
  await assertCanViewMembers(clubId, viewerId);
  return queryMembers(clubId, page);
}

/** Members' activities, newest first. */
export async function listClubActivities(
  viewerId: string,
  clubId: string,
  query: z.output<typeof ClubActivityQuery>,
): Promise<ActivityPage> {
  await assertInsider(clubId, viewerId);
  return listActivities(viewerId, { ...query, userIds: await memberIds(clubId) });
}

/** Members ranked by points under the club's rates; a null `activityType` counts every type. */
export async function getClubLeaderboard(
  viewerId: string,
  clubId: string,
  activityType: ActivityType | null,
): Promise<LeaderboardEntry[]> {
  await assertInsider(clubId, viewerId);
  const [userIds, rateTables] = await Promise.all([
    memberIds(clubId),
    getRateTables({ scope: 'club', id: clubId }),
  ]);
  return rankParticipants({
    userIds,
    type: activityType,
    score: (a) => pointsFor(a, rateTables),
  });
}

export async function getClubPointRates(
  viewerId: string,
  clubId: string,
): Promise<PointRateSettings> {
  const { canEditRates } = await assertCanViewRates(clubId, viewerId);
  return getPointRateSettings('club', clubId, canEditRates);
}

export async function setClubPointRates(
  viewerId: string,
  clubId: string,
  rates: PointRate[],
): Promise<PointRateSettings> {
  await assertCanEditRates(clubId, viewerId);
  return replaceRates('club', clubId, rates);
}
