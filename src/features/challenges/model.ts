import { z } from 'zod';
import { dimensionOf, parseUnit } from '@/lib/units';
import {
  ACTIVITY_TYPE_LIST,
  ActivityTypeFilter,
  unitsForActivityType,
  type ActivityType,
} from '@/features/activities/vocabulary';
import { POINTS_UNIT } from '@/features/points/scoring';
import type { LeaderboardEntry } from '@/features/points/model';
import type { UserSummary } from '@/features/profile/model';
import { ImageRef } from '@/features/uploads/model';

// The enum lists below mirror the CHECK constraints on `challenges` (migrations
// 20250629070422_enhance_challenges_schema and 20261205000500_challenge_status_not_null).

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

const enumOf = <T extends string>(values: Record<T, string>) =>
  z.enum(Object.keys(values) as [T, ...T[]]);

export const ChallengeTypeSchema = enumOf(CHALLENGE_TYPES);
export const DifficultyLevelSchema = enumOf(DIFFICULTY_LEVELS);
export const RewardTypeSchema = enumOf(REWARD_TYPES);

/**
 * Lifecycle the creator controls (the `challenges.status` column). Whether a challenge is
 * upcoming/active/ended comes from its dates (see `challengeStatus`).
 */
export const ChallengeStateSchema = z.enum(['draft', 'active', 'cancelled']);
export type ChallengeState = z.infer<typeof ChallengeStateSchema>;

/** States that close a challenge whatever its dates (it is shown as the state itself). */
export const CLOSED_STATES = ['draft', 'cancelled'] as const satisfies readonly ChallengeState[];
type ClosedState = (typeof CLOSED_STATES)[number];
const isClosedState = (s: ChallengeState): s is ClosedState =>
  (CLOSED_STATES as readonly ChallengeState[]).includes(s);

/** Values used when a create request or a stored row leaves a field out. */
export const CHALLENGE_DEFAULTS = {
  challengeType: 'individual',
  difficultyLevel: 'beginner',
  rewardType: 'badge',
  rewardValue: 0,
  isPublic: true,
  state: 'active',
} as const satisfies {
  challengeType: ChallengeType;
  difficultyLevel: DifficultyLevel;
  rewardType: RewardType;
  rewardValue: number;
  isPublic: boolean;
  state: ChallengeState;
};

/** What a challenge is right now, as every screen shows it. */
type ChallengeStatus = ClosedState | 'upcoming' | 'active' | 'ended';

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
  c: { state: ChallengeState; startDate: string; endDate: string },
  now: Date = new Date(),
): ChallengeStatus {
  if (isClosedState(c.state)) return c.state;
  if (now > new Date(c.endDate)) return 'ended';
  if (now < new Date(c.startDate)) return 'upcoming';
  return 'active';
}

/**
 * Whether a challenge in `status` takes new participants (capacity aside). The join INSERT in
 * server/repo.ts restates this in SQL (CLOSED_STATES + end date) so the check is atomic.
 */
export const isOpenForJoining = (status: ChallengeStatus): boolean =>
  status === 'upcoming' || status === 'active';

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
  state: ChallengeState;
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
  creator: UserSummary | null;
  club: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
  isParticipant: boolean;
  /** Creator only: edit, delete, point rates. */
  canEdit: boolean;
  /** Not yet a participant, open for joining, and not full. */
  canJoin: boolean;
  /** Null unless the viewer participates. */
  progress: ChallengeProgress | null;
}

/** A joined challenge that is running and not yet completed by the viewer. */
export const isInProgress = (c: Challenge): boolean =>
  c.status === 'active' && !c.progress?.completed;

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

/** Units a challenge on `activityType` can count in (any unit when null), plus points. */
export function unitsForChallenge(activityType: ActivityType | null): string[] {
  const units = activityType
    ? unitsForActivityType(activityType)
    : [...new Set(ACTIVITY_TYPE_LIST.flatMap((t) => unitsForActivityType(t)))];
  return [...units, POINTS_UNIT];
}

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

const wholeAbove0 = (what: string, max: number) => {
  const message = `${what} must be a whole number above 0`;
  return z.number({ error: message }).int(message).positive(message).max(max);
};

// No defaults here: under `.partial()` zod would apply them to omitted fields, turning a patch
// into a reset. `ChallengeInput` adds the defaults for create.
const fields = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  description: z.string().trim().min(1, 'Description is required').max(2000),
  activityType: ActivityTypeFilter,
  targetValue: wholeAbove0('Target', 1_000_000_000),
  unit: unitField,
  startDate: z.string().refine(isDate, 'Invalid date').transform(toIso),
  endDate: z.string().refine(isDate, 'Invalid date').transform(toIso),
  challengeType: ChallengeTypeSchema,
  difficultyLevel: DifficultyLevelSchema,
  rewardType: RewardTypeSchema,
  rewardValue: z.number().int().min(0).max(1_000_000),
  maxParticipants: wholeAbove0('Max participants', 1_000_000).nullable(),
  rules: z.string().trim().max(5000).nullable(),
  isPublic: z.boolean(),
  image: ImageRef.nullable(),
});

/** Cross-field rules, checked on create and on the merged result of a patch. */
export function challengeIssues(c: {
  startDate: string;
  endDate: string;
  activityType: ActivityType | null;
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

/**
 * Body of POST /api/challenges. The creator is the session user; `featured` is operator-only and
 * not accepted. `autoJoin` also joins the creator. `clubId` requires club membership.
 */
export const ChallengeInput = fields
  .extend({
    image: ImageRef.nullish().default(null),
    challengeType: ChallengeTypeSchema.default(CHALLENGE_DEFAULTS.challengeType),
    difficultyLevel: DifficultyLevelSchema.default(CHALLENGE_DEFAULTS.difficultyLevel),
    rewardType: RewardTypeSchema.default(CHALLENGE_DEFAULTS.rewardType),
    rewardValue: fields.shape.rewardValue.default(CHALLENGE_DEFAULTS.rewardValue),
    maxParticipants: fields.shape.maxParticipants.optional().default(null),
    rules: fields.shape.rules.optional().default(null),
    isPublic: z.boolean().default(CHALLENGE_DEFAULTS.isPublic),
    state: ChallengeStateSchema.exclude(['cancelled']).default(CHALLENGE_DEFAULTS.state),
    autoJoin: z.boolean().default(false),
    clubId: z.guid().nullish(),
  })
  .superRefine((c, ctx) => {
    for (const issue of challengeIssues(c)) {
      ctx.addIssue({ code: 'custom', path: [issue.path], message: issue.message });
    }
  });
export type ChallengeInput = z.input<typeof ChallengeInput>;
export type ChallengeInputParsed = z.output<typeof ChallengeInput>;

/** Body of PATCH /api/challenges/[id] (creator only): any subset, plus publishing/cancelling. */
export const ChallengePatch = fields
  .partial()
  .extend({ state: ChallengeStateSchema.optional() })
  .strict();
export type ChallengePatch = z.input<typeof ChallengePatch>;
export type ChallengePatchParsed = z.output<typeof ChallengePatch>;

export const CHALLENGE_SCOPES = {
  discover: 'Discover',
  upcoming: 'Upcoming',
  mine: 'My Challenges',
  completed: 'Completed',
} as const;
export type ChallengeScope = keyof typeof CHALLENGE_SCOPES;

export const MAX_CHALLENGE_PAGE = 100;

/**
 * Query of GET /api/challenges.
 * - `discover`: challenges open for joining that the viewer can see.
 * - `upcoming`: the subset of `discover` that has not started yet.
 * - `mine`: challenges the viewer joined or created and has not completed.
 * - `completed`: challenges where the viewer reached the target.
 * Every scope lists the soonest start first.
 */
export const ChallengeListQuery = z.object({
  scope: enumOf(CHALLENGE_SCOPES).default('discover'),
  q: z.string().trim().min(1).max(100).optional(),
  type: ActivityTypeFilter,
  limit: z.coerce.number().int().min(1).max(MAX_CHALLENGE_PAGE).default(50),
});
export type ChallengeListQuery = Partial<Omit<z.output<typeof ChallengeListQuery>, 'type'>> & {
  type?: z.input<typeof ActivityTypeFilter>;
};

/** Query of GET /api/challenges/[id]/activities. */
export const ChallengeActivitiesQuery = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10),
  offset: z.coerce.number().int().min(0).default(0),
});
export type ChallengeActivitiesQuery = Partial<z.output<typeof ChallengeActivitiesQuery>>;
