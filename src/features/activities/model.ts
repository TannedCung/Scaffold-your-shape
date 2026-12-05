import { z } from 'zod';
import { parseUnit } from '@/lib/units';
import {
  ACTIVITY_TYPE_LIST,
  ActivityTypeFilter,
  ActivityTypeSchema,
  unitsForActivityType,
  type ActivityType,
} from '@/features/activities/vocabulary';
import type { UserSummary } from '@/features/profile/model';

/** One activity as every screen sees it. `type`/`value`/`unit` are normalized (vocabulary). */
export interface Activity {
  id: string;
  userId: string;
  author: UserSummary;
  type: ActivityType;
  name: string;
  date: string;
  value: number;
  unit: string;
  location: string | null;
  notes: string | null;
  source: string | null;
  url: string | null;
  stravaId: string | null;
  /** Strava metrics: meters, seconds, m/s, °C, W. */
  distance: number | null;
  movingTime: number | null;
  elapsedTime: number | null;
  totalElevationGain: number | null;
  averageSpeed: number | null;
  maxSpeed: number | null;
  averageCadence: number | null;
  averageWatts: number | null;
  averageTemp: number | null;
  description: string | null;
  startLatlng: number[] | null;
  endLatlng: number[] | null;
  /** Encoded Google polyline of the route, if recorded. */
  mapPolyline: string | null;
  createdAt: string;
  updatedAt: string;
  /** Whether the viewer may edit or delete it (owner only). */
  canEdit: boolean;
}

export interface ActivitySegment {
  id: string;
  name: string;
  distance: number | null;
  elapsedTime: number | null;
  averageWatts: number | null;
}

/** Activity detail page payload: the activity, its segments and its points under the global rates. */
export interface ActivityDetail extends Activity {
  segments: ActivitySegment[];
  points: number;
}

export interface ActivityPage {
  items: Activity[];
  total: number;
}

/** The fields scoring and challenge progress read from an activity. */
export type ScoringActivity = Pick<
  Activity,
  'userId' | 'type' | 'value' | 'unit' | 'date' | 'distance' | 'movingTime' | 'elapsedTime'
>;

const isDate = (s: string) => !Number.isNaN(Date.parse(s));

/** True when `unit` is a unit the activity type can be measured in. */
function isUnitForActivityType(type: string, unit: string): boolean {
  const parsed = parseUnit(unit);
  return parsed !== null && unitsForActivityType(type).includes(parsed);
}

// The descriptions double as the MCP `log_activity` tool documentation.
const activityFields = z.object({
  name: z
    .string()
    .trim()
    .max(200)
    .optional()
    .describe('Descriptive name (e.g. "Morning 5K Run"); defaults to the type\'s label'),
  type: ActivityTypeSchema.describe(
    `Activity type: one of ${ACTIVITY_TYPE_LIST.join(', ')} (common spellings and Strava sport types are accepted)`,
  ),
  value: z
    .number()
    .finite()
    .positive()
    .describe('Numeric amount (distance, duration, repetitions, ...) in `unit`'),
  unit: z
    .string()
    .trim()
    .min(1)
    .max(30)
    .describe('Unit of `value`; must suit the type (e.g. run: distance or time, push-ups: reps)'),
  date: z
    .string()
    .refine(isDate, 'Invalid date')
    .describe('When the activity happened, ISO date-time (e.g. "2024-01-15T07:00:00Z")'),
  location: z.string().trim().max(200).nullish().describe('Where it took place'),
  notes: z.string().trim().max(2000).nullish().describe('Additional notes'),
});

const unitMatchesType = (a: { type?: ActivityType; unit?: string }, ctx: z.RefinementCtx) => {
  if (a.type !== undefined && a.unit !== undefined && !isUnitForActivityType(a.type, a.unit)) {
    ctx.addIssue({
      code: 'custom',
      path: ['unit'],
      message: `Invalid unit '${a.unit}' for ${a.type}`,
    });
  }
};

/** Body of POST /api/activities and the MCP `log_activity` input. */
export const ActivityInput = activityFields.superRefine(unitMatchesType);
export type ActivityInput = z.output<typeof ActivityInput>;

/** Body of PATCH /api/activities/[id]: any subset of the create fields. */
export const ActivityPatch = activityFields.partial().superRefine(unitMatchesType);
export type ActivityPatch = z.output<typeof ActivityPatch>;

export const ACTIVITY_PAGE_SIZE = 20;
export const MAX_ACTIVITY_PAGE = 100;

/** Query of GET /api/activities (always the viewer's own activities). */
export const ActivityListQuery = z.object({
  type: ActivityTypeFilter,
  q: z.string().trim().min(1).max(100).optional(),
  limit: z.coerce.number().int().min(1).max(MAX_ACTIVITY_PAGE).default(ACTIVITY_PAGE_SIZE),
  offset: z.coerce.number().int().min(0).default(0),
  order: z.enum(['newest', 'oldest']).default('newest'),
});
export type ActivityListParams = Partial<z.output<typeof ActivityListQuery>>;

/** A Strava activity mapped to our fields, for `importActivities` (upserted by `stravaId`). */
export interface ActivityImport {
  stravaId: string;
  type: string;
  name: string;
  date: string;
  value: number;
  unit: string;
  source: string;
  url?: string | null;
  location?: string | null;
  notes?: string | null;
  sportType?: string | null;
  distance?: number | null;
  movingTime?: number | null;
  elapsedTime?: number | null;
  totalElevationGain?: number | null;
  averageSpeed?: number | null;
  maxSpeed?: number | null;
  averageCadence?: number | null;
  averageWatts?: number | null;
  averageTemp?: number | null;
  averageHeartrate?: number | null;
  maxHeartrate?: number | null;
  calories?: number | null;
  description?: string | null;
  startLatlng?: number[] | null;
  endLatlng?: number[] | null;
  mapPolyline?: string | null;
}

/** Reactions a user can leave; one per user per activity. Mirrors the CHECK on activity_reactions (20250817080207_add_social_features.sql). */
export const REACTIONS = {
  like: { emoji: '👍', label: 'Like', color: 'info.main' },
  love: { emoji: '❤️', label: 'Love', color: 'error.main' },
  laugh: { emoji: '😂', label: 'Haha', color: 'warning.main' },
  celebrate: { emoji: '🎉', label: 'Celebrate', color: 'secondary.main' },
  fire: { emoji: '🔥', label: 'Fire', color: 'warning.dark' },
  muscle: { emoji: '💪', label: 'Strong', color: 'success.main' },
} as const;
export type ReactionType = keyof typeof REACTIONS;
export const REACTION_TYPES = Object.keys(REACTIONS) as ReactionType[];

/** Body of POST /api/activities/[id]/reactions: toggles this reaction for the viewer. */
export const ReactionInput = z.object({ reactionType: z.enum(REACTION_TYPES) });
export type ReactionInput = z.infer<typeof ReactionInput>;

/** Response of the reaction toggle: the viewer's reaction afterwards. */
export interface ReactionResult {
  reaction: ReactionType | null;
}

/** Reactions, comment and share counts for one activity, as seen by the viewer. */
export interface SocialSummary {
  reactions: Partial<Record<ReactionType, { count: number; users: UserSummary[] }>>;
  totalReactions: number;
  viewerReaction: ReactionType | null;
  commentsCount: number;
  sharesCount: number;
}

/** Body of POST /api/activities/batch/social. */
export const SocialBatchInput = z.object({ activityIds: z.array(z.guid()).min(1).max(50) });

/** A comment; top-level comments carry their replies (one level deep). */
export interface ActivityComment {
  id: string;
  content: string;
  author: UserSummary;
  parentCommentId: string | null;
  createdAt: string;
  replies: ActivityComment[];
}

/** Mirrors the length CHECK on activity_comments.content (20250817080207_add_social_features.sql). */
export const COMMENT_MAX_LENGTH = 500;

/** Body of POST /api/activities/[id]/comments. */
export const CommentInput = z.object({
  content: z.string().trim().min(1, 'Comment cannot be empty').max(COMMENT_MAX_LENGTH),
  parentCommentId: z.guid().nullish(),
});
export type CommentInput = z.infer<typeof CommentInput>;
