import 'server-only';
import { z } from 'zod';
import { notFound } from '@/lib/http';
import { UNITS } from '@/lib/units';
import { ACTIVITY_TYPES, ACTIVITY_TYPE_LIST } from '@/features/activities/vocabulary';
import { createActivity, getActivity, listActivities } from '@/features/activities/server/ops';
import { CHALLENGE_SCOPES, type ChallengeScope } from '@/features/challenges/model';
import { getChallenge, listChallenges } from '@/features/challenges/server/ops';
import { getClub, listClubs } from '@/features/clubs/server/ops';
import { getUserStats } from '@/features/stats/server/stats';

// Tool names and descriptions are part of the contract with the external Pili assistant.
// Every tool acts as the user the assistant token was minted for; none takes a user id.

const MAX_RESULTS = 50;
const LIST_RESOURCE_SIZE = 50;

/** Every spelling `log_activity` accepts: our types plus the Strava sport types they map from. */
const ACTIVITY_TYPE_NAMES = [
  ...new Set(ACTIVITY_TYPE_LIST.flatMap((t) => [t, ...ACTIVITY_TYPES[t].strava])),
] as [string, ...string[]];
const UNIT_NAMES = (Object.entries(UNITS) as [string, { aliases: readonly string[] }][]).flatMap(
  ([unit, def]) => [unit, ...def.aliases],
) as [string, ...string[]];

const isDate = (s: string) => !Number.isNaN(Date.parse(s));
const isoDate = (example: string) =>
  z.string().refine(isDate, 'Invalid date').describe(`ISO date-time, e.g. "${example}"`);
const limit = z
  .number()
  .int()
  .min(1)
  .max(MAX_RESULTS)
  .default(10)
  .describe(`Maximum number of results to return (default: 10, max: ${MAX_RESULTS})`);
const searchQuery = (examples: string) =>
  z
    .string()
    .trim()
    .max(100)
    .optional()
    .describe(`Search text (e.g. ${examples}). Leave empty to get all.`);

/** Private clubs are only visible to the assistant for members (same rule as the member list). */
const visibleClubs = async (userId: string) =>
  (await listClubs(userId, 'all')).filter((c) => c.canViewMembers);

const matches = (q: string | undefined, ...fields: (string | null)[]) =>
  !q || fields.some((f) => f?.toLowerCase().includes(q.toLowerCase()));

/** A tool as the MCP server sees it: JSON Schema for `tools/list`, and a call that validates its args. */
export interface McpTool {
  description: string;
  inputSchema: Record<string, unknown>;
  call: (userId: string, args: unknown) => Promise<unknown>;
}

function tool<S extends z.ZodType>({
  description,
  input,
  run,
}: {
  description: string;
  input: S;
  run: (userId: string, args: z.output<S>) => Promise<unknown>;
}): McpTool {
  const { $schema: _dialect, ...inputSchema } = z.toJSONSchema(input, { io: 'input' });
  return {
    description,
    inputSchema,
    call: (userId, args) => run(userId, input.parse(args ?? {})),
  };
}

export const TOOLS: Record<string, McpTool> = {
  search_activities: tool({
    description:
      'Search the user\'s activities by name, notes or type with optional date filtering. Returns matching activities with type, value, unit, date and location, newest first. Sample request: {"query": "morning run", "limit": 5, "startDate": "2024-01-01T00:00:00Z", "endDate": "2024-01-31T23:59:59Z"}',
    input: z.object({
      query: searchQuery('"morning run", "yoga", "ride"'),
      limit,
      startDate: isoDate('2024-01-01T00:00:00Z').optional(),
      endDate: isoDate('2024-01-31T23:59:59Z').optional(),
    }),
    run: async (userId, { query, limit, startDate, endDate }) =>
      (await listActivities(userId, { q: query || undefined, from: startDate, to: endDate, limit }))
        .items,
  }),

  get_activity_details: tool({
    description:
      'Get detailed information about a specific activity (including segments and points), required activityId. Sample request: {"activityId": "550e8400-e29b-41d4-a716-446655440000"}',
    input: z.object({
      activityId: z.guid().describe('Unique identifier of the activity to retrieve'),
    }),
    run: async (userId, { activityId }) => {
      const activity = await getActivity(userId, activityId);
      if (!activity) throw notFound('Activity not found');
      return activity;
    },
  }),

  log_activity: tool({
    description:
      'Log a new activity for the user that has already happened. The value is converted to the standard unit for the activity type. Sample request: {"name": "Morning 5K Run", "type": "Run", "value": 5, "unit": "kilometers", "date": "2024-01-15T07:00:00Z", "location": "Central Park", "notes": "Great weather today!"}',
    input: z.object({
      name: z
        .string()
        .trim()
        .max(200)
        .describe('Descriptive name for the activity (e.g. "Morning 5K Run", "HIIT Workout")'),
      type: z.enum(ACTIVITY_TYPE_NAMES).describe('Type of activity - one of the allowed values'),
      value: z
        .number()
        .positive()
        .describe('Numeric amount (distance, duration, repetitions, ...) in `unit`'),
      unit: z
        .enum(UNIT_NAMES)
        .describe(
          'Unit of `value`; must suit the activity type (e.g. running → distance or time, push-ups → reps)',
        ),
      date: isoDate('2024-01-15T07:00:00Z').describe('When the activity happened (ISO date-time)'),
      location: z.string().trim().max(200).optional().describe('Where it took place'),
      notes: z.string().trim().max(2000).optional().describe('Additional notes'),
    }),
    run: (userId, input) => createActivity(userId, input),
  }),

  search_challenges: tool({
    description:
      'Search challenges the user can see by title or description. `scope` picks open challenges to discover (default), the user\'s own in-progress challenges, or completed ones; results include target, dates, status and the user\'s progress. Sample request: {"query": "running", "limit": 5, "isPublic": true}',
    input: z.object({
      query: searchQuery('"running", "monthly"'),
      limit,
      isPublic: z
        .boolean()
        .optional()
        .describe('true: public challenges only; false: private only; omit for both'),
      scope: z
        .enum(Object.keys(CHALLENGE_SCOPES) as [ChallengeScope, ...ChallengeScope[]])
        .default('discover')
        .describe('discover (upcoming/active), mine (joined or created, not completed), completed'),
    }),
    run: async (userId, { query, limit, isPublic, scope }) =>
      (await listChallenges(userId, { scope, q: query || undefined, limit: 100 }))
        .filter((c) => isPublic === undefined || c.isPublic === isPublic)
        .slice(0, limit),
  }),

  get_challenge_details: tool({
    description:
      'Get details about a specific challenge: metadata, participant count, status and the user\'s progress. Sample request: {"challengeId": "550e8400-e29b-41d4-a716-446655440001"}',
    input: z.object({
      challengeId: z.guid().describe('Unique identifier of the challenge to retrieve'),
    }),
    run: (userId, { challengeId }) => getChallenge(userId, challengeId),
  }),

  search_clubs: tool({
    description:
      'Search clubs by name or description. Returns name, description, member count, privacy and whether the user is a member. Private clubs are only included when the user is a member. Sample request: {"query": "running club", "limit": 10, "isPrivate": false}',
    input: z.object({
      query: searchQuery('"running club", "cycling"'),
      limit,
      isPrivate: z
        .boolean()
        .optional()
        .describe('true: private clubs only; false: public only; omit for both'),
    }),
    run: async (userId, { query, limit, isPrivate }) =>
      (await visibleClubs(userId))
        .filter(
          (c) =>
            matches(query, c.name, c.description) &&
            (isPrivate === undefined || c.isPrivate === isPrivate),
        )
        .slice(0, limit),
  }),

  get_club_details: tool({
    description:
      'Get details about a specific club: metadata, member count, privacy and the user\'s membership. Sample request: {"clubId": "550e8400-e29b-41d4-a716-446655440002"}',
    input: z.object({ clubId: z.guid().describe('Unique identifier of the club to retrieve') }),
    run: async (userId, { clubId }) => {
      const club = await getClub(userId, clubId);
      if (!club.canViewMembers) throw notFound('Club not found');
      return club;
    },
  }),

  get_user_stats: tool({
    description:
      "Get the user's all-time statistics: activity summaries (total count, distance in meters, time in minutes, calories, reps), breakdowns by type and unit, averages per unit, recent trends (last week/month), streaks (current and longest), challenge participation and completion rate, club memberships and the most recent activity. Sample request: {}",
    input: z.object({}),
    run: (userId) => getUserStats(userId),
  }),
};

export const RESOURCES: Record<
  string,
  { name: string; description: string; read: (userId: string) => Promise<unknown> }
> = {
  'activities://list': {
    name: 'Activities List',
    description: "The user's most recent activities",
    read: async (userId: string) =>
      (await listActivities(userId, { limit: LIST_RESOURCE_SIZE })).items,
  },
  'challenges://list': {
    name: 'Challenges List',
    description: 'Upcoming and active challenges the user can see',
    read: (userId: string) =>
      listChallenges(userId, { scope: 'discover', limit: LIST_RESOURCE_SIZE }),
  },
  'clubs://list': {
    name: 'Clubs List',
    description: 'Clubs the user can see',
    read: async (userId: string) => (await visibleClubs(userId)).slice(0, LIST_RESOURCE_SIZE),
  },
};
