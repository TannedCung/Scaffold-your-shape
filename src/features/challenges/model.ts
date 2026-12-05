/** Challenge API contract: DTOs returned by /api/challenges* and the zod schemas for their inputs. */
import { z } from 'zod';
import { dimensionOf, parseUnit } from '@/lib/units';
import {
  ACTIVITY_TYPE_LIST,
  ANY_ACTIVITY_TYPE,
  unitsForActivityType,
  type ActivityType,
} from '@/features/activities/vocabulary';
import { POINTS_UNIT } from '@/features/points/scoring';
import type { LeaderboardEntry } from '@/features/points/model';
import { ImageRef } from '@/features/uploads/model';

export const CHALLENGE_TYPES = {
  individual: 'Individual',
  team: 'Team',
  club: 'Club',
} as const;
export type ChallengeType = keyof typeof CHALLENGE_TYPES;

export const DIFFICULTY_LEVELS = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
} as const;
export type DifficultyLevel = keyof typeof DIFFICULTY_LEVELS;

export const REWARD_TYPES = {
  badge: 'Badge',
  points: 'Points',
  certificate: 'Certificate',
  custom: 'Custom',
} as const;
export type RewardType = keyof typeof REWARD_TYPES;

/**
 * Lifecycle the creator controls (the `challenges.status` column). `completed` is a legacy column
 * value; whether a challenge is upcoming/active/ended comes from its dates (see `challengeStatus`).
 */
export const CHALLENGE_STATES = ['draft', 'active', 'cancelled'] as const;
export type ChallengeState = (typeof CHALLENGE_STATES)[number];

/** What a challenge is right now, as every screen shows it. */
export type ChallengeStatus = 'draft' | 'upcoming' | 'active' | 'ended' | 'cancelled';

export const CHALLENGE_STATUS_LABELS: Record<
  ChallengeStatus,
  { label: string; color: 'default' | 'warning' | 'success' | 'info' | 'error' }
> = {
  draft: { label: 'Draft', color: 'default' },
  upcoming: { label: 'Upcoming', color: 'warning' },
  active: { label: 'Active', color: 'success' },
  ended: { label: 'Ended', color: 'info' },
  cancelled: { label: 'Cancelled', color: 'error' },
};

/** The one definition of a challenge's status: stored lifecycle first, then the date window. */
export function challengeStatus(
  c: { state: string; startDate: string; endDate: string },
  now: Date = new Date(),
): ChallengeStatus {
  if (c.state === 'draft' || c.state === 'cancelled') return c.state;
  if (c.state === 'completed' || now > new Date(c.endDate)) return 'ended';
  if (now < new Date(c.startDate)) return 'upcoming';
  return 'active';
}

/** The viewer's progress: the sum of `progressFor` over their activities dated in the window. */
export interface ChallengeProgress {
  /** In the challenge unit (or points). */
  value: number;
  /** 0–100. */
  percent: number;
  completed: boolean;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  /** Cover image, ready to display (may be a short-lived signed URL; never store it). */
  imageUrl: string | null;
  /** Null counts every activity type. */
  activityType: ActivityType | null;
  targetValue: number;
  /** A unit from `lib/units`, or `points` (scored with the challenge's point rates). */
  unit: string;
  startDate: string;
  endDate: string;
  status: ChallengeStatus;
  challengeType: ChallengeType;
  difficultyLevel: DifficultyLevel;
  rewardType: RewardType;
  rewardValue: number;
  maxParticipants: number | null;
  rules: string | null;
  isPublic: boolean;
  /** Set by the operators in the DB; not user-editable. */
  featured: boolean;
  participantCount: number;
  creator: { id: string; name: string } | null;
  club: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
  isParticipant: boolean;
  /** Creator only: edit, delete, point rates. */
  canEdit: boolean;
  /** Not yet a participant, the challenge is upcoming or active, and it is not full. */
  canJoin: boolean;
  /** Null unless the viewer participates. */
  progress: ChallengeProgress | null;
}

/** One leaderboard row: progress in the challenge unit, with completion against the target. */
export interface ChallengeStanding extends LeaderboardEntry {
  percent: number;
  completed: boolean;
}

export interface JoinResult {
  isParticipant: boolean;
  participantCount: number;
}

const isDate = (s: string) => !Number.isNaN(Date.parse(s));
const toIso = (s: string) => new Date(s).toISOString();

const enumOf = <T extends string>(values: Record<T, string>) =>
  z.enum(Object.keys(values) as [T, ...T[]]);

/** Units a challenge on `activityType` can count in (any unit when null), plus points. */
export function unitsForChallenge(activityType: string | null): string[] {
  const units = activityType
    ? unitsForActivityType(activityType)
    : [...new Set(ACTIVITY_TYPE_LIST.flatMap((t) => unitsForActivityType(t)))];
  return [...units, POINTS_UNIT];
}

const activityTypeField = z.enum([ANY_ACTIVITY_TYPE, ...ACTIVITY_TYPE_LIST]);

/** Stored activity type: null (or `ANY_ACTIVITY_TYPE` on input) counts every type. */
export const challengeActivityType = (
  t: ActivityType | typeof ANY_ACTIVITY_TYPE | null | undefined,
): ActivityType | null => (!t || t === ANY_ACTIVITY_TYPE ? null : t);

const unitField = z
  .string()
  .trim()
  .min(1)
  .transform((u, ctx) => {
    if (u === POINTS_UNIT) return u;
    const parsed = parseUnit(u);
    if (!parsed) ctx.addIssue({ code: 'custom', message: `Unknown unit ${u}` });
    return parsed ?? u;
  });

// No defaults here: under `.partial()` zod would apply them to omitted fields, turning a patch
// into a reset. `ChallengeInput` adds the defaults for create.
const fields = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  description: z.string().trim().min(1, 'Description is required').max(2000),
  activityType: activityTypeField.nullable(),
  targetValue: z.number().int().positive().max(1_000_000_000),
  unit: unitField,
  startDate: z.string().refine(isDate, 'Invalid date').transform(toIso),
  endDate: z.string().refine(isDate, 'Invalid date').transform(toIso),
  challengeType: enumOf(CHALLENGE_TYPES),
  difficultyLevel: enumOf(DIFFICULTY_LEVELS),
  rewardType: enumOf(REWARD_TYPES),
  rewardValue: z.number().int().min(0).max(1_000_000),
  maxParticipants: z.number().int().positive().max(1_000_000).nullable(),
  rules: z.string().trim().max(5000).nullable(),
  isPublic: z.boolean(),
  image: ImageRef.nullable(),
});

/** Cross-field rules, checked on create and on the merged result of a patch. */
export function challengeIssues(c: {
  startDate: string;
  endDate: string;
  activityType: string | null;
  unit: string;
}): { path: string; message: string }[] {
  const issues: { path: string; message: string }[] = [];
  if (new Date(c.startDate) >= new Date(c.endDate)) {
    issues.push({ path: 'endDate', message: 'End date must be after start date' });
  }
  const unitOk =
    c.unit === POINTS_UNIT ||
    unitsForChallenge(c.activityType).some((u) => dimensionOf(u) === dimensionOf(c.unit));
  if (!unitOk) issues.push({ path: 'unit', message: 'Invalid unit for this activity type' });
  return issues;
}

const crossCheck = (
  c: {
    startDate: string;
    endDate: string;
    activityType: ActivityType | typeof ANY_ACTIVITY_TYPE | null;
    unit: string;
  },
  ctx: z.RefinementCtx,
) => {
  const activityType = challengeActivityType(c.activityType);
  for (const issue of challengeIssues({ ...c, activityType })) {
    ctx.addIssue({ code: 'custom', path: [issue.path], message: issue.message });
  }
};

/**
 * Body of POST /api/challenges. The creator is the session user; `featured` is operator-only and
 * not accepted. `autoJoin` also joins the creator. `clubId` requires club membership.
 */
export const ChallengeInput = fields
  .extend({
    activityType: activityTypeField.nullish().default(null),
    image: ImageRef.nullish().default(null),
    challengeType: enumOf(CHALLENGE_TYPES).default('individual'),
    difficultyLevel: enumOf(DIFFICULTY_LEVELS).default('beginner'),
    rewardType: enumOf(REWARD_TYPES).default('badge'),
    rewardValue: z.number().int().min(0).max(1_000_000).default(0),
    maxParticipants: z.number().int().positive().max(1_000_000).nullish().default(null),
    rules: z.string().trim().max(5000).nullish().default(null),
    isPublic: z.boolean().default(true),
    state: z.enum(['draft', 'active']).default('active'),
    autoJoin: z.boolean().default(false),
    clubId: z.guid().nullish(),
  })
  .superRefine(crossCheck);
export type ChallengeInput = z.input<typeof ChallengeInput>;
export type ChallengeInputParsed = z.output<typeof ChallengeInput>;

/** Body of PATCH /api/challenges/[id] (creator only): any subset, plus publishing/cancelling. */
export const ChallengePatch = fields
  .partial()
  .extend({ state: z.enum(CHALLENGE_STATES).optional() })
  .strict();
export type ChallengePatch = z.input<typeof ChallengePatch>;
export type ChallengePatchParsed = z.output<typeof ChallengePatch>;

export const CHALLENGE_SCOPES = {
  discover: 'Discover',
  mine: 'My Challenges',
  completed: 'Completed',
} as const;
export type ChallengeScope = keyof typeof CHALLENGE_SCOPES;

/**
 * Query of GET /api/challenges.
 * - `discover`: upcoming and active challenges the viewer can see.
 * - `mine`: challenges the viewer joined or created and has not completed.
 * - `completed`: challenges where the viewer reached the target.
 */
export const ChallengeListQuery = z.object({
  scope: enumOf(CHALLENGE_SCOPES).default('discover'),
  q: z.string().trim().min(1).max(100).optional(),
  type: activityTypeField.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});
export type ChallengeListQuery = Partial<z.output<typeof ChallengeListQuery>>;

/** Query of GET /api/challenges/[id]/activities. */
export const ChallengeActivitiesQuery = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10),
  offset: z.coerce.number().int().min(0).default(0),
});
export type ChallengeActivitiesQuery = Partial<z.output<typeof ChallengeActivitiesQuery>>;
