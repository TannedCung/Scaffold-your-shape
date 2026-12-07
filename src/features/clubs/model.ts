import { z } from 'zod';
import { ImageRef } from '@/features/uploads/model';
import { ActivityTypeFilter } from '@/features/activities/vocabulary';

/**
 * Club roles, in display order. `manages`: may edit settings, manage members and point rates
 * (the creator always may). Mirrors the `club_members.role` CHECK in the initial schema migration.
 */
export const CLUB_ROLES = {
  admin: { label: 'Admin', manages: true },
  member: { label: 'Member', manages: false },
} as const satisfies Record<string, { label: string; manages: boolean }>;
export type ClubRole = keyof typeof CLUB_ROLES;
export const ClubRole = z.enum(Object.keys(CLUB_ROLES) as [ClubRole, ...ClubRole[]]);
export const CLUB_ROLE_LIST = ClubRole.options;

export const isManagerRole = (role: ClubRole | null): boolean =>
  role !== null && CLUB_ROLES[role].manages;
/** Roles that manage; a club always keeps at least one member holding one of them. */
export const MANAGER_ROLES = CLUB_ROLE_LIST.filter(isManagerRole);
export const CREATOR_ROLE: ClubRole = 'admin';
export const JOINED_ROLE: ClubRole = 'member';

const managerRoleNames = MANAGER_ROLES.map((r) => CLUB_ROLES[r].label.toLowerCase()).join(' or ');

/** How many of `roles` hold each role (null = not a member, not counted). */
export function countRoles(roles: (ClubRole | null)[]): Record<ClubRole, number> {
  const counts = Object.fromEntries(CLUB_ROLE_LIST.map((r) => [r, 0])) as Record<ClubRole, number>;
  for (const role of roles) if (role) counts[role] += 1;
  return counts;
}

/** Why an action is refused; the server's 403 text, also shown before the UI offers the action. */
export const CLUB_PERMISSION_MESSAGES = {
  manage: `Only the club creator or a club ${managerRoleNames} can do this`,
  delete: 'Only the club creator can delete the club',
  viewMembers: 'Only members can see this private club',
  membersOnly: 'Only club members can see this',
  keepManager: `A club needs at least one ${managerRoleNames}. Give another member that role first.`,
} as const;

/** A club as the viewer sees it. */
export interface Club {
  id: string;
  name: string;
  description: string;
  creatorId: string | null;
  /** Cover image, ready to display (may be a short-lived signed URL; never store it). */
  backgroundImageUrl: string | null;
  /** Computed from club_members on read. */
  memberCount: number;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
  isMember: boolean;
  /** The viewer's role, null when not a member. */
  role: ClubRole | null;
  /** When the viewer joined, null when not a member. */
  joinedAt: string | null;
  /** Viewer may edit settings, manage members and point rates (creator or a managing role). */
  canManage: boolean;
  /** Viewer may see the member list (public club, or a member of a private one). */
  canViewMembers: boolean;
  /** Viewer may see the club's point rates (members and the creator). */
  /** Members and the creator: may see the feed and leaderboard. */
  canViewActivity: boolean;
  canViewRates: boolean;
  /** Viewer may change the club's point rates (same as `canManage`). */
  canEditRates: boolean;
  /** Viewer may delete the club (the creator). */
  canDelete: boolean;
}

/** One member as listed on a club page (no email). */
export interface ClubMember {
  userId: string;
  name: string;
  avatarUrl: string | null;
  role: ClubRole;
  joinedAt: string;
}

export interface ClubMemberPage {
  items: ClubMember[];
  total: number;
}

const name = z.string().trim().min(1, 'Club name is required').max(100);
const description = z.string().trim().min(1, 'Description is required').max(2000);

/** Body of POST /api/clubs. `backgroundImage` is what the upload route returned (`key`), or an external URL. */
export const ClubInput = z.strictObject({
  name,
  description,
  isPrivate: z.boolean().default(false),
  backgroundImage: ImageRef.nullish(),
});
export type ClubInput = z.input<typeof ClubInput>;

/** Body of PATCH /api/clubs/[id]: any subset; `null` clears the cover. */
export const ClubPatch = z
  .strictObject({
    name,
    description,
    isPrivate: z.boolean(),
    backgroundImage: ImageRef.nullable(),
  })
  .partial();
export type ClubPatch = z.infer<typeof ClubPatch>;

/** Body of PATCH /api/clubs/[id]/members/[memberId]. */
export const MemberRolePatch = z.strictObject({ role: ClubRole });
export type MemberRolePatch = z.infer<typeof MemberRolePatch>;

export const MAX_CLUB_PAGE = 100;

/**
 * Query of GET /api/clubs: every club, or only the viewer's, optionally matching `q`, one page
 * at a time.
 */
export const ClubListQuery = z.object({
  scope: z.enum(['all', 'mine']).default('all'),
  q: z.string().trim().min(1).max(100).optional(),
  limit: z.coerce.number().int().min(1).max(MAX_CLUB_PAGE).default(MAX_CLUB_PAGE),
  offset: z.coerce.number().int().min(0).default(0),
});
export type ClubScope = z.output<typeof ClubListQuery>['scope'];

const CLUB_MEMBER_PAGE_SIZE = 100;

export const ClubMemberQuery = z.object({
  limit: z.coerce.number().int().min(1).max(500).default(CLUB_MEMBER_PAGE_SIZE),
  offset: z.coerce.number().int().min(0).default(0),
});
export type ClubMemberQuery = Partial<z.output<typeof ClubMemberQuery>>;

const CLUB_FEED_PAGE_SIZE = 12;

export const ClubActivityQuery = z.object({
  type: ActivityTypeFilter,
  limit: z.coerce.number().int().min(1).max(100).default(CLUB_FEED_PAGE_SIZE),
  offset: z.coerce.number().int().min(0).default(0),
});
export type ClubActivityQuery = Partial<z.output<typeof ClubActivityQuery>>;

export const ClubLeaderboardQuery = z.object({ activityType: ActivityTypeFilter });
