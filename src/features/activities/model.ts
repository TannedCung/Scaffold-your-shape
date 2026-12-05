/** Activity API contract: DTOs returned by /api/activities* and the zod schemas for their inputs. */
import { z } from 'zod';
import { parseUnit } from '@/lib/units';
import {
  parseActivityType,
  unitsForActivityType,
  type ActivityType,
} from '@/features/activities/vocabulary';

/** A user as shown next to an activity, reaction or comment. */
export interface UserSummary {
  id: string;
  name: string;
  avatarUrl: string | null;
}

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

/** A Strava segment effort within an activity. */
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

/** A page of activities. */
export interface ActivityPage {
  items: Activity[];
  total: number;
}

const isDate = (s: string) => !Number.isNaN(Date.parse(s));

/** True when `unit` is a unit the activity type can be measured in. */
export function isUnitForActivityType(type: string, unit: string): boolean {
  const parsed = parseUnit(unit);
  return parsed !== null && unitsForActivityType(type).includes(parsed);
}

const activityFields = z.object({
  type: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .refine((t) => parseActivityType(t) !== null, 'Unknown activity type'),
  name: z.string().trim().max(200).optional(),
  date: z.string().refine(isDate, 'Invalid date'),
  value: z.number().finite().positive(),
  unit: z.string().trim().min(1).max(30),
  location: z.string().trim().max(200).nullish(),
  notes: z.string().trim().max(2000).nullish(),
});

const unitMatchesType = (a: { type?: string; unit?: string }, ctx: z.RefinementCtx) => {
  if (a.type !== undefined && a.unit !== undefined && !isUnitForActivityType(a.type, a.unit)) {
    ctx.addIssue({ code: 'custom', path: ['unit'], message: `Invalid unit for ${a.type}` });
  }
};

/** Body of POST /api/activities (and MCP `log_activity`). */
export const ActivityInput = activityFields.superRefine(unitMatchesType);
export type ActivityInput = z.infer<typeof ActivityInput>;

/** Body of PATCH /api/activities/[id]: any subset of the create fields. */
export const ActivityPatch = activityFields.partial().superRefine(unitMatchesType);
export type ActivityPatch = z.infer<typeof ActivityPatch>;

/** Query of GET /api/activities. Defaults to the viewer's own activities. */
export const ActivityListQuery = z.object({
  userId: z.string().min(1).optional(),
  type: z.string().trim().min(1).max(50).optional(),
  q: z.string().trim().min(1).max(100).optional(),
  from: z.string().refine(isDate, 'Invalid date').optional(),
  to: z.string().refine(isDate, 'Invalid date').optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
  order: z.enum(['newest', 'oldest']).default('newest'),
});
export type ActivityListQuery = Partial<z.output<typeof ActivityListQuery>>;

/** A Strava activity mapped to our fields, for `importActivities` (upserted by `stravaId`). */
export interface ActivityImport {
  stravaId: string;
  type: string;
  name: string;
  date: string;
  value: number;
  unit: string;
  source?: string;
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
  segments?: {
    id: number;
    name: string;
    distance: number | null;
    elapsedTime: number | null;
    movingTime: number | null;
    averageWatts: number | null;
    startDate: string | null;
  }[];
}

/** Reactions a user can leave; one per user per activity. The DB CHECK on activity_reactions mirrors the keys. */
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

/** Body of POST /api/activities/[id]/comments. */
export const CommentInput = z.object({
  content: z.string().trim().min(1, 'Comment cannot be empty').max(500),
  parentCommentId: z.guid().nullish(),
});
export type CommentInput = z.infer<typeof CommentInput>;

/** Where an activity can be shared; `copy` copies the link (an internal share). */
export const SHARE_PLATFORMS = [
  'copy',
  'twitter',
  'facebook',
  'linkedin',
  'whatsapp',
  'telegram',
] as const;
export type SharePlatform = (typeof SHARE_PLATFORMS)[number];

/** Body of POST /api/activities/[id]/share (records the share; the link is built client-side). */
export const ShareInput = z.object({
  platform: z
    .enum(SHARE_PLATFORMS)
    .nullish()
    .transform((p) => p ?? 'copy'),
});
export type ShareInput = z.input<typeof ShareInput>;
