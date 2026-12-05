import 'server-only';
import { badRequest, forbidden, notFound } from '@/lib/http';
import type { Db } from '@/lib/db';
import {
  CLUB_PERMISSION_MESSAGES,
  isManagerRole,
  type Club,
  type ClubRole,
} from '@/features/clubs/model';
import {
  countManagers,
  findClub,
  type ClubRecord,
  type ClubWithRole,
} from '@/features/clubs/server/repo';

// Product rules:
// - Any signed-in user sees every club's card (name, description, cover, member count) and may
//   join any club directly, private ones included: there is no approval flow.
// - A private club's member list is visible to its members only; a public club's to everyone.
//   Member emails are never exposed.
// - The activity feed, leaderboard and point rates are visible to members (and the creator) only,
//   public clubs too.
// - The creator or a managing role (`CLUB_ROLES[role].manages`) manages the club (settings, roles,
//   member removal, editing point rates); only the creator may delete it.
// - A club always keeps at least one member with a managing role.

function canManage(club: ClubRecord, role: ClubRole | null, viewerId: string): boolean {
  return club.creatorId === viewerId || isManagerRole(role);
}

function canViewMembers(club: ClubRecord, role: ClubRole | null): boolean {
  return !club.isPrivate || role !== null;
}

function canViewRates(club: ClubRecord, role: ClubRole | null, viewerId: string): boolean {
  return role !== null || club.creatorId === viewerId;
}

function canDelete(club: ClubRecord, viewerId: string): boolean {
  return club.creatorId === viewerId;
}

/** The club DTO for `viewerId`, with the permission flags the UI uses. */
export function toClubView({ club, role, joinedAt }: ClubWithRole, viewerId: string): Club {
  return {
    ...club,
    isMember: role !== null,
    role,
    joinedAt,
    canManage: canManage(club, role, viewerId),
    canViewMembers: canViewMembers(club, role),
    canViewRates: canViewRates(club, role, viewerId),
    canEditRates: canManage(club, role, viewerId),
    canDelete: canDelete(club, viewerId),
  };
}

/** Loads the club and the viewer's role; 404 if it does not exist. */
export async function loadClub(clubId: string, viewerId: string): Promise<ClubWithRole> {
  const found = await findClub(clubId, viewerId);
  if (!found) throw notFound('Club not found');
  return found;
}

export async function assertCanViewMembers(clubId: string, viewerId: string): Promise<void> {
  const { club, role } = await loadClub(clubId, viewerId);
  if (!canViewMembers(club, role)) throw forbidden(CLUB_PERMISSION_MESSAGES.viewMembers);
}

/** Feed and leaderboard access. */
export async function assertMember(clubId: string, viewerId: string): Promise<void> {
  const { role } = await loadClub(clubId, viewerId);
  if (role === null) throw forbidden(CLUB_PERMISSION_MESSAGES.membersOnly);
}

/** Point-rate access; returns the viewer's club DTO for its `canEditRates` flag. */
export async function assertCanViewRates(clubId: string, viewerId: string): Promise<Club> {
  const club = toClubView(await loadClub(clubId, viewerId), viewerId);
  if (!club.canViewRates) throw forbidden(CLUB_PERMISSION_MESSAGES.membersOnly);
  return club;
}

export async function assertCanEditRates(clubId: string, viewerId: string): Promise<void> {
  const club = toClubView(await loadClub(clubId, viewerId), viewerId);
  if (!club.canEditRates) throw forbidden(CLUB_PERMISSION_MESSAGES.manage);
}

export async function assertCanManage(clubId: string, viewerId: string): Promise<void> {
  const { club, role } = await loadClub(clubId, viewerId);
  if (!canManage(club, role, viewerId)) throw forbidden(CLUB_PERMISSION_MESSAGES.manage);
}

export async function assertCanDelete(clubId: string, viewerId: string): Promise<void> {
  const { club } = await loadClub(clubId, viewerId);
  if (!canDelete(club, viewerId)) throw forbidden(CLUB_PERMISSION_MESSAGES.delete);
}

/** A member may remove themselves (leave); a manager may remove anyone. */
export async function assertCanRemove(
  clubId: string,
  viewerId: string,
  targetId: string,
): Promise<void> {
  if (viewerId === targetId) return;
  await assertCanManage(clubId, viewerId);
}

/**
 * Throws if changing a member's role from `from` to `to` (null = removed) would leave the club
 * without a manager. Call inside a transaction after locking the club row.
 */
export async function assertKeepsAManager(
  tx: Db,
  clubId: string,
  from: ClubRole,
  to: ClubRole | null,
): Promise<void> {
  const change = Number(isManagerRole(to)) - Number(isManagerRole(from));
  if (change < 0 && (await countManagers(tx, clubId)) + change < 1) {
    throw badRequest(CLUB_PERMISSION_MESSAGES.keepManager);
  }
}
