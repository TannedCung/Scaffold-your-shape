import { ACTIVITY_TYPES, type ActivityType } from '@/features/activities/vocabulary';
import {
  CHALLENGE_DEFAULTS,
  ChallengeInput,
  type Challenge,
  type ChallengeState,
  type ChallengeType,
  type DifficultyLevel,
} from '@/features/challenges/model';

export interface ChallengeFormValues {
  title: string;
  description: string;
  /** Null counts every activity type. */
  activityType: ActivityType | null;
  targetValue: string;
  unit: string;
  /** `datetime-local` input values. */
  startDate: string;
  endDate: string;
  challengeType: ChallengeType;
  difficultyLevel: DifficultyLevel;
  maxParticipants: string;
  rules: string;
  isPublic: boolean;
  autoJoin: boolean;
  state: ChallengeState;
  /** Stored image ref to send; undefined = unchanged. */
  image: string | null | undefined;
  imagePreview: string | null;
}

const pad = (n: number) => String(n).padStart(2, '0');
function toLocalInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

export function emptyChallengeValues(): ChallengeFormValues {
  const now = new Date();
  return {
    title: '',
    description: '',
    activityType: 'run',
    targetValue: '',
    unit: ACTIVITY_TYPES.run.primaryUnit,
    startDate: toLocalInput(now),
    endDate: toLocalInput(new Date(now.getTime() + 7 * 86_400_000)),
    challengeType: CHALLENGE_DEFAULTS.challengeType,
    difficultyLevel: CHALLENGE_DEFAULTS.difficultyLevel,
    maxParticipants: '',
    rules: '',
    isPublic: CHALLENGE_DEFAULTS.isPublic,
    autoJoin: false,
    state: CHALLENGE_DEFAULTS.state,
    image: undefined,
    imagePreview: null,
  };
}

export function challengeValuesFrom(c: Challenge): ChallengeFormValues {
  return {
    title: c.title,
    description: c.description,
    activityType: c.activityType,
    targetValue: String(c.targetValue),
    unit: c.unit,
    startDate: toLocalInput(new Date(c.startDate)),
    endDate: toLocalInput(new Date(c.endDate)),
    challengeType: c.challengeType,
    difficultyLevel: c.difficultyLevel,
    maxParticipants: c.maxParticipants === null ? '' : String(c.maxParticipants),
    rules: c.rules ?? '',
    isPublic: c.isPublic,
    autoJoin: false,
    state: c.state,
    image: undefined,
    imagePreview: c.imageUrl,
  };
}

/** A `datetime-local` value as ISO; left as typed when it is not a date, so validation reports it. */
function toIso(local: string): string {
  const date = new Date(local);
  return Number.isNaN(date.getTime()) ? local : date.toISOString();
}

/**
 * The fields both dialogs send, validated with the API's own `ChallengeInput` schema; null with
 * the first problem to show when invalid. Lifecycle (`state`, `autoJoin`) is added per dialog.
 */
export function toChallengeInput(
  v: ChallengeFormValues,
): { input: ChallengeInput; error: null } | { input: null; error: string } {
  const input = {
    title: v.title,
    description: v.description,
    activityType: v.activityType,
    targetValue: v.targetValue.trim() ? Number(v.targetValue) : Number.NaN,
    unit: v.unit,
    startDate: toIso(v.startDate),
    endDate: toIso(v.endDate),
    challengeType: v.challengeType,
    difficultyLevel: v.difficultyLevel,
    maxParticipants: v.maxParticipants.trim() ? Number(v.maxParticipants) : null,
    rules: v.rules.trim() || null,
    isPublic: v.isPublic,
    ...(v.image !== undefined && { image: v.image }),
  } satisfies ChallengeInput;
  const parsed = ChallengeInput.safeParse(input);
  if (!parsed.success) return { input: null, error: parsed.error.issues[0].message };
  return { input, error: null };
}
