import 'server-only';
import type { z } from 'zod';
import { badRequest, conflict, forbidden, notFound } from '@/lib/http';
import type { ActivityType } from '@/features/activities/vocabulary';
import type { ActivityPage } from '@/features/activities/model';
import { listActivities } from '@/features/activities/server/ops';
import type { PointRate } from '@/features/points/scoring';
import type { PointRateSettings } from '@/features/points/model';
import { getPointRateSettings, replaceRates } from '@/features/points/server/rates';
import { toUserSummaries } from '@/features/profile/server/summary';
import { resolveImageUrl } from '@/features/uploads/server/storage';
import { isClubMember } from '@/features/clubs/server/repo';
import {
  challengeIssues,
  challengeStatus,
  isOpenForJoining,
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
import {
  challengeStandings,
  countingFilter,
  viewerProgress,
} from '@/features/challenges/server/progress';

interface WithProgress {
  c: ChallengeRecord;
  progress: ChallengeProgress | null;
}

async function toDtos(viewerId: string, items: WithProgress[], now = new Date()) {
  const creators = await toUserSummaries(items.flatMap(({ c }) => (c.creator ? [c.creator] : [])));
  const creatorById = new Map(creators.map((u) => [u.id, u]));
  return Promise.all(
    items.map(async ({ c, progress }): Promise<Challenge> => ({
      id: c.id,
      title: c.title,
      description: c.description,
      imageUrl: await resolveImageUrl(c.imageRef),
      activityType: c.activityType,
      targetValue: c.targetValue,
      unit: c.unit,
      startDate: c.startDate,
      endDate: c.endDate,
      state: c.state,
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
      creator: (c.creator && creatorById.get(c.creator.id)) ?? null,
      club: c.clubId ? { id: c.clubId, name: c.clubName ?? 'Club' } : null,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      isParticipant: c.isParticipant,
      canEdit: canEditChallenge(viewerId, c),
      canJoin: canJoinChallenge(viewerId, c, now),
      progress,
    })),
  );
}

const withViewerProgress = (viewerId: string, records: ChallengeRecord[]) =>
  Promise.all(records.map(async (c) => ({ c, progress: await viewerProgress(viewerId, c) })));

async function load(viewerId: string, id: string): Promise<ChallengeRecord> {
  const c = await findChallenge(viewerId, id);
  assertCanView(viewerId, c);
  return c;
}

/** A parsed `ChallengeListQuery`; server callers may leave out the type filter. */
type ChallengeListFilters = Omit<z.output<typeof ChallengeListQuery>, 'type'> & {
  type?: ActivityType | null;
};

/** Challenges for a list scope (see `ChallengeListQuery`), with the viewer's progress. */
export async function listChallenges(
  viewerId: string,
  { scope, q, type, limit }: ChallengeListFilters,
): Promise<Challenge[]> {
  const now = new Date();
  const personal = scope === 'mine' || scope === 'completed';
  const records = (
    await queryChallenges(viewerId, { q, relation: personal ? 'joinedOrCreated' : undefined })
  ).filter((c) => canViewChallenge(viewerId, c) && (!type || c.activityType === type));

  if (!personal) {
    const status = (c: ChallengeRecord) => challengeStatus(c, now);
    const shown = records
      .filter((c) =>
        scope === 'upcoming' ? status(c) === 'upcoming' : isOpenForJoining(status(c)),
      )
      .slice(0, limit);
    return toDtos(viewerId, await withViewerProgress(viewerId, shown), now);
  }

  const items = (await withViewerProgress(viewerId, records))
    .filter(({ progress }) => (scope === 'completed') === !!progress?.completed)
    .slice(0, limit);
  return toDtos(viewerId, items, now);
}

/** Every challenge the user participates in (any status), with their progress. Not paged. */
export async function listParticipations(userId: string): Promise<Challenge[]> {
  const records = (await queryChallenges(userId, { relation: 'joined' })).filter((c) =>
    canViewChallenge(userId, c),
  );
  return toDtos(userId, await withViewerProgress(userId, records));
}

export async function getChallenge(viewerId: string, id: string): Promise<Challenge> {
  const c = await load(viewerId, id);
  const [dto] = await toDtos(viewerId, [{ c, progress: await viewerProgress(viewerId, c) }]);
  return dto;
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
    activityType: input.activityType,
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
  const { image, ...rest } = patch;
  const defined = Object.fromEntries(
    Object.entries(rest).filter(([, v]) => v !== undefined),
  ) as Partial<ChallengeFields>;
  const next: ChallengeFields = {
    ...fieldsOf(current),
    ...defined,
    ...(image !== undefined && { imageRef: image }),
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
  return challengeStandings(viewerId, c, await participantIds(id));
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
    ...countingFilter(c),
    limit,
    offset,
  });
}

/** Throws unless the viewer may edit the challenge (404 hidden/missing, 403 not the creator). */
async function assertChallengeEditor(viewerId: string, id: string): Promise<void> {
  assertCanEdit(viewerId, await findChallenge(viewerId, id));
}

/** Whether the viewer may edit the challenge (false when it is missing or hidden). */
export async function canEditChallengeById(viewerId: string, id: string): Promise<boolean> {
  const c = await findChallenge(viewerId, id);
  return !!c && canViewChallenge(viewerId, c) && canEditChallenge(viewerId, c);
}

/** The challenge's point-rate settings; creator only. */
export async function getChallengePointRates(
  viewerId: string,
  id: string,
): Promise<PointRateSettings> {
  await assertChallengeEditor(viewerId, id);
  return getPointRateSettings('challenge', id, true);
}

export async function setChallengePointRates(
  viewerId: string,
  id: string,
  rates: PointRate[],
): Promise<PointRateSettings> {
  await assertChallengeEditor(viewerId, id);
  return replaceRates('challenge', id, rates);
}
