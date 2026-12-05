import {
  ACTIVITY_TYPES,
  ANY_ACTIVITY_TYPE,
  type ActivityType,
} from '@/features/activities/vocabulary';
import {
  challengeIssues,
  type Challenge,
  type ChallengeInput,
  type ChallengeState,
  type ChallengeType,
  type DifficultyLevel,
} from '@/features/challenges/model';

export interface ChallengeFormValues {
  title: string;
  description: string;
  activityType: ActivityType | typeof ANY_ACTIVITY_TYPE;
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
    challengeType: 'individual',
    difficultyLevel: 'beginner',
    maxParticipants: '',
    rules: '',
    isPublic: true,
    autoJoin: false,
    state: 'active',
    image: undefined,
    imagePreview: null,
  };
}

export function challengeValuesFrom(c: Challenge): ChallengeFormValues {
  return {
    title: c.title,
    description: c.description,
    activityType: c.activityType ?? ANY_ACTIVITY_TYPE,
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
    state: c.status === 'draft' || c.status === 'cancelled' ? c.status : 'active',
    image: undefined,
    imagePreview: c.imageUrl,
  };
}

/** The create body for valid values, or null with the first problem to show. */
export function toChallengeInput(
  v: ChallengeFormValues,
): { input: ChallengeInput; error: null } | { input: null; error: string } {
  const target = Number(v.targetValue);
  const max = v.maxParticipants ? Number(v.maxParticipants) : null;
  if (!v.title.trim()) return { input: null, error: 'Title is required' };
  if (!v.description.trim()) return { input: null, error: 'Description is required' };
  if (!Number.isInteger(target) || target <= 0) {
    return { input: null, error: 'Target must be a whole number above 0' };
  }
  if (max !== null && (!Number.isInteger(max) || max <= 0)) {
    return { input: null, error: 'Max participants must be a whole number above 0' };
  }
  const startDate = new Date(v.startDate).toISOString();
  const endDate = new Date(v.endDate).toISOString();
  const activityType = v.activityType === ANY_ACTIVITY_TYPE ? null : v.activityType;
  const [issue] = challengeIssues({ startDate, endDate, activityType, unit: v.unit });
  if (issue) return { input: null, error: issue.message };
  return {
    error: null,
    input: {
      title: v.title.trim(),
      description: v.description.trim(),
      activityType: v.activityType,
      targetValue: target,
      unit: v.unit,
      startDate,
      endDate,
      challengeType: v.challengeType,
      difficultyLevel: v.difficultyLevel,
      maxParticipants: max,
      rules: v.rules.trim() || null,
      isPublic: v.isPublic,
      ...(v.image !== undefined && { image: v.image }),
    },
  };
}
