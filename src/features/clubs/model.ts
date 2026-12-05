/** Club API contract: DTOs returned by /api/clubs* and the zod schemas for their inputs. */
import { z } from 'zod';
import { ImageRef } from '@/features/uploads/model';
import { ANY_ACTIVITY_TYPE } from '@/features/activities/vocabulary';

export const CLUB_ROLES = ['admin', 'member'] as const;
export const ClubRole = z.enum(CLUB_ROLES);
export type ClubRole = z.infer<typeof ClubRole>;

/** A club as the viewer sees it. Image fields are displayable URLs. */
export interface Club {
  id: string;
  name: string;
  description: string;
  creatorId: string | null;
  imageUrl: string | null;
  backgroundImageUrl: string | null;
  /** Maintained by the DB trigger on club_members. */
  memberCount: number;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
  isMember: boolean;
  /** The viewer's role, null when not a member. */
  role: ClubRole | null;
  /** When the viewer joined, null when not a member. */
  joinedAt: string | null;
  /** Viewer may edit settings, manage members and point rates (creator or admin). */
  canManage: boolean;
  /** Viewer may see the member list (public club, or a member of a private one). */
  canViewMembers: boolean;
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

/**
 * Body of POST /api/clubs. `image`/`backgroundImage` are what the upload route returned
 * (`key`), or an external URL.
 */
export const ClubInput = z.strictObject({
  name,
  description,
  isPrivate: z.boolean().default(false),
  image: ImageRef.nullish(),
  backgroundImage: ImageRef.nullish(),
});
export type ClubInput = z.input<typeof ClubInput>;

/** Body of PATCH /api/clubs/[id]: any subset; `null` clears an image. */
export const ClubPatch = z
  .strictObject({
    name,
    description,
    isPrivate: z.boolean(),
    image: ImageRef.nullable(),
    backgroundImage: ImageRef.nullable(),
  })
  .partial();
export type ClubPatch = z.infer<typeof ClubPatch>;

/** Body of PATCH /api/clubs/[id]/members/[memberId]. */
export const MemberRolePatch = z.strictObject({ role: ClubRole });
export type MemberRolePatch = z.infer<typeof MemberRolePatch>;

/** Query of GET /api/clubs: every club, or only the viewer's. */
export const ClubListQuery = z.object({ scope: z.enum(['all', 'mine']).default('all') });
export type ClubScope = z.output<typeof ClubListQuery>['scope'];

export const ClubMemberQuery = z.object({
  limit: z.coerce.number().int().min(1).max(500).default(100),
  offset: z.coerce.number().int().min(0).default(0),
});

export const ClubActivityQuery = z.object({
  type: z.string().trim().min(1).max(50).default(ANY_ACTIVITY_TYPE),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  offset: z.coerce.number().int().min(0).default(0),
});
export type ClubActivityQuery = Partial<z.output<typeof ClubActivityQuery>>;

export const ClubLeaderboardQuery = z.object({
  activityType: z.string().trim().min(1).max(50).default(ANY_ACTIVITY_TYPE),
});
