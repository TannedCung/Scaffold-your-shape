import 'server-only';
import type { z } from 'zod';
import { badRequest, conflict, forbidden, notFound } from '@/lib/http';
import { normalizeActivityType, ANY_ACTIVITY_TYPE } from '@/features/activities/vocabulary';
import type { ActivityPage } from '@/features/activities/model';
import { listActivities } from '@/features/activities/server/ops';
import type { PointRate } from '@/features/points/scoring';
import { getScopeRates, replaceRates } from '@/features/points/server/rates';
import { resolveImageUrl } from '@/features/uploads/server/storage';
import {
  challengeActivityType,
  challengeIssues,
  challengeStatus,
  type Challenge,
  type ChallengeActivitiesQuery,
  type ChallengeInputParsed,
  type ChallengeListQuery,
  type ChallengePatchParsed,
  type ChallengeProgress,
  type ChallengeStanding,
  type JoinResult,
} from '@/features/challenges/model';
import {
  countParticipants,
  deleteChallengeRow,
  deleteParticipant,
  findChallenge,
  insertChallenge,
  insertParticipant,
  isClubMember,
  participantIds,
  queryChallenges,
  updateChallengeFields,
  type ChallengeFields,
  type ChallengeRecord,
} from '@/features/challenges/server/repo';
import {
  assertCanEdit,
  assertCanView,
  canEditChallenge,
  canJoinChallenge,
  canViewChallenge,
  isFull,
} from '@/features/challenges/server/policy';
import { challengeStandings, viewerProgress } from '@/features/challenges/server/progress';

async function toDto(
  viewerId: string,
  c: ChallengeRecord,
  progress: ChallengeProgress | null,
  now = new Date(),
): Promise<Challenge> {
  return {
    id: c.id,
    title: c.title,
    description: c.description,
    imageUrl: await resolveImageUrl(c.imageRef),
    activityType: c.activityType,
    targetValue: c.targetValue,
    unit: c.unit,
    startDate: c.startDate,
    endDate: c.endDate,
    status: challengeStatus(c, now),
    challengeType: c.challengeType,
    difficultyLevel: c.difficultyLevel,
    rewardType: c.rewardType,
    rewardValue: c.rewardValue,
    maxParticipants: c.maxParticipants,
    rules: c.rules,
    isPublic: c.isPublic,
    featured: c.featured,
    participantCount: c.participantCount,
    creator: c.creatorId ? { id: c.creatorId, name: c.creatorName ?? 'Unknown user' } : null,
    club: c.clubId ? { id: c.clubId, name: c.clubName ?? 'Club' } : null,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
    isParticipant: c.isParticipant,
    canEdit: canEditChallenge(viewerId, c),
    canJoin: canJoinChallenge(viewerId, c, now),
    progress,
  };
}

async function load(viewerId: string, id: string): Promise<ChallengeRecord> {
  const c = await findChallenge(viewerId, id);
  assertCanView(viewerId, c);
  return c;
}

/** Challenges for a list tab (see `ChallengeListQuery`), with the viewer's progress. */
export async function listChallenges(
  viewerId: string,
  query: z.output<typeof ChallengeListQuery>,
): Promise<Challenge[]> {
  const { scope, q, type, limit } = query;
  const now = new Date();
  const wanted = type && type !== ANY_ACTIVITY_TYPE ? normalizeActivityType(type) : null;
  const records = (
    await queryChallenges(viewerId, { q, joinedOrCreated: scope !== 'discover' })
  ).filter((c) => canViewChallenge(viewerId, c) && (!wanted || c.activityType === wanted));

  if (scope === 'discover') {
    const open = records
      .filter((c) => ['upcoming', 'active'].includes(challengeStatus(c, now)))
      .slice(0, limit);
    return Promise.all(
      open.map(async (c) => toDto(viewerId, c, await viewerProgress(viewerId, c), now)),
    );
  }

  const withProgress = await Promise.all(
    records.map(async (c) => ({ c, progress: await viewerProgress(viewerId, c) })),
  );
  return Promise.all(
    withProgress
      .filter(({ progress }) => (scope === 'completed') === !!progress?.completed)
      .slice(0, limit)
      .map(({ c, progress }) => toDto(viewerId, c, progress, now)),
  );
}

export async function getChallenge(viewerId: string, id: string): Promise<Challenge> {
  const c = await load(viewerId, id);
  return toDto(viewerId, c, await viewerProgress(viewerId, c));
}

function fieldsOf(c: ChallengeRecord): ChallengeFields {
  return {
    title: c.title,
    description: c.description,
    imageRef: c.imageRef,
    activityType: c.activityType,
    targetValue: c.targetValue,
    unit: c.unit,
    startDate: c.startDate,
    endDate: c.endDate,
    state: c.state,
    challengeType: c.challengeType,
    difficultyLevel: c.difficultyLevel,
    rewardType: c.rewardType,
    rewardValue: c.rewardValue,
    maxParticipants: c.maxParticipants,
    rules: c.rules,
    isPublic: c.isPublic,
  };
}

/** Creates a challenge owned by `userId`; a club challenge requires membership of that club. */
export async function createChallenge(
  userId: string,
  input: ChallengeInputParsed,
): Promise<Challenge> {
  if (input.clubId && !(await isClubMember(input.clubId, userId))) {
    throw forbidden('Only club members can create challenges for this club');
  }
  const id = await insertChallenge(userId, {
    title: input.title,
    description: input.description,
    imageRef: input.image,
    activityType: challengeActivityType(input.activityType),
    targetValue: input.targetValue,
    unit: input.unit,
    startDate: input.startDate,
    endDate: input.endDate,
    state: input.state,
    challengeType: input.challengeType,
    difficultyLevel: input.difficultyLevel,
    rewardType: input.rewardType,
    rewardValue: input.rewardValue,
    maxParticipants: input.maxParticipants,
    rules: input.rules || null,
    isPublic: input.isPublic,
    clubId: input.clubId ?? null,
    autoJoin: input.autoJoin,
  });
  return getChallenge(userId, id);
}

/** Applies an allow-listed patch; creator only. Cross-field rules are checked on the result. */
export async function updateChallenge(
  userId: string,
  id: string,
  patch: ChallengePatchParsed,
): Promise<Challenge> {
  const current = await findChallenge(userId, id);
  assertCanEdit(userId, current);
  const { image, activityType, ...rest } = patch;
  const defined = Object.fromEntries(
    Object.entries(rest).filter(([, v]) => v !== undefined),
  ) as Partial<ChallengeFields>;
  const next: ChallengeFields = {
    ...fieldsOf(current),
    ...defined,
    ...(image !== undefined && { imageRef: image }),
    ...(activityType !== undefined && { activityType: challengeActivityType(activityType) }),
  };
  next.rules = next.rules || null;
  const [issue] = challengeIssues(next);
  if (issue) throw badRequest(issue.message);
  await updateChallengeFields(id, next);
  return getChallenge(userId, id);
}

/** Deletes a challenge with its participants and rates; creator only. */
export async function deleteChallenge(userId: string, id: string): Promise<void> {
  await assertChallengeEditor(userId, id);
  await deleteChallengeRow(id);
}

export async function joinChallenge(userId: string, id: string): Promise<JoinResult> {
  const c = await load(userId, id);
  if (c.isParticipant) throw conflict('You already joined this challenge');
  if (isFull(c)) throw conflict('This challenge is full');
  if (!canJoinChallenge(userId, c)) throw badRequest('This challenge is not open for joining');
  // The insert re-checks window and capacity atomically; false means a concurrent join won.
  if (!(await insertParticipant(id, userId))) throw conflict('This challenge is full or closed');
  return { isParticipant: true, participantCount: await countParticipants(id) };
}

export async function leaveChallenge(userId: string, id: string): Promise<JoinResult> {
  await load(userId, id);
  if (!(await deleteParticipant(id, userId))) {
    throw notFound('You are not a participant in this challenge');
  }
  return { isParticipant: false, participantCount: await countParticipants(id) };
}

/** Every participant ranked by progress (see server/progress.ts for the exact rule). */
export async function getChallengeLeaderboard(
  viewerId: string,
  id: string,
): Promise<ChallengeStanding[]> {
  const c = await load(viewerId, id);
  return challengeStandings(c, await participantIds(id));
}

/** Participants' activities of the challenge's type dated within its window, newest first. */
export async function listChallengeActivities(
  viewerId: string,
  id: string,
  { limit, offset }: z.output<typeof ChallengeActivitiesQuery>,
): Promise<ActivityPage> {
  const c = await load(viewerId, id);
  return listActivities(viewerId, {
    userIds: await participantIds(id),
    type: c.activityType ?? undefined,
    from: c.startDate,
    to: c.endDate,
    limit,
    offset,
  });
}

/** Throws unless the viewer may edit the challenge (404 hidden/missing, 403 not the creator). */
export async function assertChallengeEditor(viewerId: string, id: string): Promise<void> {
  assertCanEdit(viewerId, await findChallenge(viewerId, id));
}

/** The challenge's own point-rate overrides (empty when it uses the defaults); creator only. */
export async function getChallengePointRates(viewerId: string, id: string): Promise<PointRate[]> {
  await assertChallengeEditor(viewerId, id);
  return getScopeRates('challenge', id);
}

export async function setChallengePointRates(
  viewerId: string,
  id: string,
  rates: PointRate[],
): Promise<PointRate[]> {
  await assertChallengeEditor(viewerId, id);
  await replaceRates('challenge', id, rates);
  return getScopeRates('challenge', id);
}
