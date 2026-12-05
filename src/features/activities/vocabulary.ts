/**
 * The activity taxonomy. Every list of activity types, label, colour, icon, unit choice,
 * Strava mapping and default point rate derives from this table.
 */
import { z } from 'zod';
import { convert, dimensionOf, parseUnit, unitsOfDimension, type Unit } from '@/lib/units';

/** Category palette for activity types (earth tones, validated for colour-blind separation). */
export const CATEGORY_COLORS = {
  run: '#00866A',
  strength: '#BF8532',
  ride: '#3070A8',
  walk: '#699541',
  yoga: '#835392',
  swim: '#BF624B',
  other: '#A6B4AC',
} as const;

export type ActivityIconName =
  'run' | 'walk' | 'cycle' | 'hike' | 'swim' | 'workout' | 'yoga' | 'snow' | 'water' | 'other';

interface ActivityTypeDef {
  label: string;
  icon: ActivityIconName;
  color: string;
  /** Unit values are stored in. */
  primaryUnit: Unit;
  /** Default points per unit; any unit of the same dimension is converted first. */
  pointRates: Partial<Record<Unit, number>>;
  /** Strava `sport_type`/`type` values that map to this activity type. */
  strava: string[];
}

export const ACTIVITY_TYPES = {
  run: {
    label: 'Run',
    icon: 'run',
    color: CATEGORY_COLORS.run,
    primaryUnit: 'kilometers',
    pointRates: { kilometers: 10, minutes: 1 },
    strava: ['Run', 'TrailRun', 'VirtualRun', 'Track', 'Treadmill'],
  },
  walk: {
    label: 'Walk',
    icon: 'walk',
    color: CATEGORY_COLORS.walk,
    primaryUnit: 'kilometers',
    pointRates: { kilometers: 5, minutes: 0.5 },
    strava: ['Walk'],
  },
  cycle: {
    label: 'Ride',
    icon: 'cycle',
    color: CATEGORY_COLORS.ride,
    primaryUnit: 'kilometers',
    pointRates: { kilometers: 3, minutes: 0.3 },
    strava: [
      'Ride',
      'MountainBikeRide',
      'GravelRide',
      'VirtualRide',
      'EBikeRide',
      'VeloMobile',
      'Handcycle',
      'Wheelchair',
    ],
  },
  hike: {
    label: 'Hike',
    icon: 'hike',
    color: CATEGORY_COLORS.walk,
    primaryUnit: 'kilometers',
    pointRates: { kilometers: 8, minutes: 0.8 },
    strava: ['Hike'],
  },
  swim: {
    label: 'Swim',
    icon: 'swim',
    color: CATEGORY_COLORS.swim,
    primaryUnit: 'meters',
    pointRates: { meters: 0.02, minutes: 2 },
    strava: ['Swim', 'OpenWaterSwim'],
  },
  workout: {
    label: 'Workout',
    icon: 'workout',
    color: CATEGORY_COLORS.strength,
    primaryUnit: 'minutes',
    pointRates: { minutes: 0.5, calories: 0.01, kilometers: 2 },
    strava: ['WeightTraining', 'Workout', 'Crossfit', 'Elliptical', 'StairStepper', 'ParallelBars'],
  },
  yoga: {
    label: 'Yoga',
    icon: 'yoga',
    color: CATEGORY_COLORS.yoga,
    primaryUnit: 'minutes',
    pointRates: { minutes: 0.5 },
    strava: ['Yoga'],
  },
  pushup: {
    label: 'Push-ups',
    icon: 'workout',
    color: CATEGORY_COLORS.strength,
    primaryUnit: 'reps',
    pointRates: { reps: 0.1 },
    strava: ['Pushup'],
  },
  situp: {
    label: 'Sit-ups',
    icon: 'workout',
    color: CATEGORY_COLORS.strength,
    primaryUnit: 'reps',
    pointRates: { reps: 0.1 },
    strava: ['Situp'],
  },
  pullup: {
    label: 'Pull-ups',
    icon: 'workout',
    color: CATEGORY_COLORS.strength,
    primaryUnit: 'reps',
    pointRates: { reps: 0.2 },
    strava: ['PullUp'],
  },
  ski: {
    label: 'Ski',
    icon: 'snow',
    color: CATEGORY_COLORS.other,
    primaryUnit: 'kilometers',
    pointRates: { kilometers: 6, minutes: 0.6 },
    strava: ['AlpineSki', 'BackcountrySki', 'NordicSki', 'RollerSki'],
  },
  snowboard: {
    label: 'Snowboard',
    icon: 'snow',
    color: CATEGORY_COLORS.other,
    primaryUnit: 'kilometers',
    pointRates: { kilometers: 5, minutes: 0.5 },
    strava: ['Snowboard'],
  },
  skate: {
    label: 'Skate',
    icon: 'other',
    color: CATEGORY_COLORS.other,
    primaryUnit: 'kilometers',
    pointRates: { kilometers: 4, minutes: 0.4 },
    strava: ['IceSkate', 'InlineSkate', 'Skateboard'],
  },
  snowshoe: {
    label: 'Snowshoe',
    icon: 'snow',
    color: CATEGORY_COLORS.other,
    primaryUnit: 'kilometers',
    pointRates: { kilometers: 7, minutes: 0.7 },
    strava: ['Snowshoe'],
  },
  kayak: {
    label: 'Kayak',
    icon: 'water',
    color: CATEGORY_COLORS.other,
    primaryUnit: 'kilometers',
    pointRates: { kilometers: 4, minutes: 0.4 },
    strava: ['Kayaking'],
  },
  row: {
    label: 'Row',
    icon: 'water',
    color: CATEGORY_COLORS.other,
    primaryUnit: 'meters',
    pointRates: { meters: 0.003, minutes: 0.3 },
    strava: ['Rowing'],
  },
  paddle: {
    label: 'Paddle',
    icon: 'water',
    color: CATEGORY_COLORS.other,
    primaryUnit: 'kilometers',
    pointRates: { kilometers: 4, minutes: 0.4 },
    strava: ['StandUpPaddling'],
  },
  surf: {
    label: 'Surf',
    icon: 'water',
    color: CATEGORY_COLORS.other,
    primaryUnit: 'minutes',
    pointRates: { minutes: 0.8 },
    strava: ['Surfing'],
  },
  windsurf: {
    label: 'Windsurf',
    icon: 'water',
    color: CATEGORY_COLORS.other,
    primaryUnit: 'kilometers',
    pointRates: { kilometers: 3, minutes: 0.3 },
    strava: ['Windsurf'],
  },
  sail: {
    label: 'Sail',
    icon: 'water',
    color: CATEGORY_COLORS.other,
    primaryUnit: 'kilometers',
    pointRates: { kilometers: 2, minutes: 0.2 },
    strava: ['Sail'],
  },
  climb: {
    label: 'Climb',
    icon: 'other',
    color: CATEGORY_COLORS.other,
    primaryUnit: 'minutes',
    pointRates: { minutes: 1.2 },
    strava: ['RockClimbing'],
  },
  golf: {
    label: 'Golf',
    icon: 'other',
    color: CATEGORY_COLORS.other,
    primaryUnit: 'minutes',
    pointRates: { minutes: 0.3 },
    strava: ['Golf'],
  },
} as const satisfies Record<string, ActivityTypeDef>;

export type ActivityType = keyof typeof ACTIVITY_TYPES;

/** Types in display order. */
export const ACTIVITY_TYPE_LIST = Object.keys(ACTIVITY_TYPES) as ActivityType[];

/** Activity type a challenge or leaderboard uses to mean "any type". */
export const ANY_ACTIVITY_TYPE = 'overall';

/** Fallback for types we cannot recognise. */
const FALLBACK_TYPE: ActivityType = 'workout';

const BY_NAME: Record<string, ActivityType> = Object.fromEntries(
  (Object.entries(ACTIVITY_TYPES) as [ActivityType, ActivityTypeDef][]).flatMap(([type, def]) => [
    [type, type],
    [def.label.toLowerCase(), type],
    ...def.strava.map((s) => [s.toLowerCase(), type]),
  ]),
);
Object.assign(BY_NAME, {
  bike: 'cycle',
  ride: 'cycle',
  cycling: 'cycle',
  running: 'run',
  walking: 'walk',
  swimming: 'swim',
  hiking: 'hike',
});

export function isActivityType(value: string): value is ActivityType {
  return Object.hasOwn(ACTIVITY_TYPES, value);
}

/** Type for a recognised spelling, including Strava sport types ("TrailRun" → "run"); null otherwise. */
export function parseActivityType(raw: string | null | undefined): ActivityType | null {
  if (!raw) return null;
  return BY_NAME[raw.trim().toLowerCase()] ?? null;
}

/** Any accepted spelling of an activity type → the type; unknown spellings are a validation issue. */
export const ActivityTypeSchema = z.string().transform((raw, ctx): ActivityType => {
  const type = parseActivityType(raw);
  if (!type) {
    ctx.addIssue({ code: 'custom', message: `Unknown activity type '${raw}'` });
    return z.NEVER;
  }
  return type;
});

/** A filter on activity type: absent, empty or `ANY_ACTIVITY_TYPE` mean "all types" (null). */
export const ActivityTypeFilter = z
  .string()
  .nullish()
  .transform((raw, ctx): ActivityType | null => {
    if (!raw || raw === ANY_ACTIVITY_TYPE) return null;
    const type = parseActivityType(raw);
    if (!type) {
      ctx.addIssue({ code: 'custom', message: `Unknown activity type '${raw}'` });
      return z.NEVER;
    }
    return type;
  });

/** Like `parseActivityType`, but unrecognised spellings fall back to "workout" (imports, old rows). */
export function normalizeActivityType(raw: string | null | undefined): ActivityType {
  return parseActivityType(raw) ?? FALLBACK_TYPE;
}

/** Every lowercase spelling that normalizes to `type`, for matching rows stored before normalization. */
export function activityTypeAliases(type: ActivityType): string[] {
  return Object.entries(BY_NAME).flatMap(([name, t]) => (t === type ? [name] : []));
}

export function activityTypeDef(type: string): ActivityTypeDef {
  return ACTIVITY_TYPES[normalizeActivityType(type)];
}

/** Units a user can enter for a type: every unit sharing a dimension with one of its point rates. */
export function unitsForActivityType(type: string): Unit[] {
  const def = activityTypeDef(type);
  const dimensions = new Set(
    [def.primaryUnit, ...(Object.keys(def.pointRates) as Unit[])].map((u) => dimensionOf(u)),
  );
  return [...dimensions].flatMap((d) => (d ? unitsOfDimension(d) : []));
}

/**
 * Normalized form stored for an activity: canonical type, and the value in the type's primary
 * unit when convertible (otherwise the canonical form of the given unit).
 */
export function normalizeActivity(input: { type: string; value: number; unit: string }): {
  type: ActivityType;
  value: number;
  unit: string;
} {
  const type = normalizeActivityType(input.type);
  const { primaryUnit } = ACTIVITY_TYPES[type];
  const inPrimary = convert(input.value, input.unit, primaryUnit);
  if (inPrimary !== null) return { type, value: inPrimary, unit: primaryUnit };
  return { type, value: input.value, unit: parseUnit(input.unit) ?? input.unit };
}
