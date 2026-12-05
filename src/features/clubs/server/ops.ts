import 'server-only';
import { db, transaction } from '@/lib/db';
import { badRequest, conflict, notFound } from '@/lib/http';
import type { ActivityPage } from '@/features/activities/model';
import { listActivities } from '@/features/activities/server/ops';
import type { LeaderboardEntry, PointRate } from '@/features/points/model';
import { rankParticipants } from '@/features/points/server/leaderboard';
import { getRateTables, getScopeRates, replaceRates } from '@/features/points/server/rates';
import type {
  Club,
  ClubActivityQuery,
  ClubInput,
  ClubMember,
  ClubMemberPage,
  ClubPatch,
  ClubRole,
  ClubScope,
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
  assertCanManage,
  assertCanRemove,
  assertCanViewMembers,
  assertKeepsAnAdmin,
  assertMember,
  loadClub,
  toClubView,
} from '@/features/clubs/server/policy';

export async function listClubs(viewerId: string, scope: ClubScope): Promise<Club[]> {
  const clubs = await queryClubs(viewerId, scope === 'mine');
  return clubs.map((c) => toClubView(c, viewerId));
}

export async function getClub(viewerId: string, clubId: string): Promise<Club> {
  return toClubView(await loadClub(clubId, viewerId), viewerId);
}

/** Creates the club and the creator's admin membership together. */
export async function createClub(userId: string, input: ClubInput): Promise<Club> {
  const id = await transaction(async (tx) => {
    const clubId = await insertClub(tx, userId, input);
    await insertMember(tx, clubId, userId, 'admin');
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
  if (!(await insertMember(db, clubId, userId, 'member'))) {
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
    await assertKeepsAnAdmin(tx, clubId, role);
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
    await assertKeepsAnAdmin(tx, clubId, current);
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
  query: ClubActivityQuery,
): Promise<ActivityPage> {
  await assertMember(clubId, viewerId);
  return listActivities(viewerId, { ...query, userIds: await memberIds(clubId) });
}

/** Members ranked by points under the club's rates; `activityType` 'overall' counts every type. */
export async function getClubLeaderboard(
  viewerId: string,
  clubId: string,
  activityType: string,
): Promise<LeaderboardEntry[]> {
  await assertMember(clubId, viewerId);
  const [userIds, rateTables] = await Promise.all([memberIds(clubId), getRateTables({ clubId })]);
  return rankParticipants({ userIds, activityType, rateTables });
}

/** The club's own rate overrides (empty when it uses the defaults). */
export async function getClubPointRates(viewerId: string, clubId: string): Promise<PointRate[]> {
  await assertCanViewMembers(clubId, viewerId);
  return getScopeRates('club', clubId);
}

export async function setClubPointRates(
  viewerId: string,
  clubId: string,
  rates: PointRate[],
): Promise<PointRate[]> {
  await assertCanManage(clubId, viewerId);
  await replaceRates('club', clubId, rates);
  return getScopeRates('club', clubId);
}
