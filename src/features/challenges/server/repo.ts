import 'server-only';
import { db, sql, transaction, type Sql } from '@/lib/db';
import { parseUnit } from '@/lib/units';
import { parseActivityType, type ActivityType } from '@/features/activities/vocabulary';
import { POINTS_UNIT } from '@/features/points/scoring';
import type { ProfileRef } from '@/features/profile/server/summary';
import { isClubMemberSql } from '@/features/clubs/server/repo';
import {
  CHALLENGE_DEFAULTS,
  CLOSED_STATES,
  ChallengeStateSchema,
  ChallengeTypeSchema,
  DifficultyLevelSchema,
  RewardTypeSchema,
  type ChallengeState,
  type ChallengeType,
  type DifficultyLevel,
  type RewardType,
} from '@/features/challenges/model';

/** A challenge row as the domain sees it, plus the viewer's relation to it. No URLs resolved yet. */
export interface ChallengeRecord {
  id: string;
  title: string;
  description: string;
  imageRef: string | null;
  activityType: ActivityType | null;
  targetValue: number;
  unit: string;
  startDate: string;
  endDate: string;
  state: ChallengeState;
  challengeType: ChallengeType;
  difficultyLevel: DifficultyLevel;
  rewardType: RewardType;
  rewardValue: number;
  maxParticipants: number | null;
  rules: string | null;
  isPublic: boolean;
  featured: boolean;
  creator: ProfileRef | null;
  clubId: string | null;
  clubName: string | null;
  createdAt: string;
  updatedAt: string;
  participantCount: number;
  isParticipant: boolean;
  /** The viewer is a member of the challenge's club. */
  inClub: boolean;
}

interface ChallengeRow {
  id: string;
  title: string;
  description: string | null;
  background_image_url: string | null;
  activity_type: string | null;
  target_value: number | null;
  unit: string | null;
  start_date: string;
  end_date: string;
  status: string;
  challenge_type: string;
  difficulty_level: string;
  reward_type: string;
  reward_value: number | null;
  max_participants: number | null;
  rules: string | null;
  is_public: boolean | null;
  featured: boolean | null;
  creator_id: string | null;
  creator_name: string | null;
  creator_avatar: string | null;
  club_id: string | null;
  club_name: string | null;
  created_at: string;
  updated_at: string;
  participant_count: number;
  is_participant: boolean;
  in_club: boolean;
}

const selectFor = (viewerId: string) => sql`
  SELECT c.id, c.title, c.description, c.background_image_url, c.activity_type, c.target_value,
         c.unit, c.start_date, c.end_date, c.status, c.challenge_type, c.difficulty_level,
         c.reward_type, c.reward_value, c.max_participants, c.rules, c.is_public, c.featured,
         c.creator_id, p.name AS creator_name, p.avatar_url AS creator_avatar, c.club_id, cl.name AS club_name,
         c.created_at, c.updated_at,
         (SELECT count(*) FROM challenge_participants cp WHERE cp.challenge_id = c.id)
           AS participant_count,
         EXISTS (SELECT 1 FROM challenge_participants cp
                 WHERE cp.challenge_id = c.id AND cp.user_id = ${viewerId}) AS is_participant,
         ${isClubMemberSql(sql`c.club_id`, viewerId)} AS in_club
  FROM challenges c
  LEFT JOIN profiles p ON p.id = c.creator_id
  LEFT JOIN clubs cl ON cl.id = c.club_id`;

const toRecord = (r: ChallengeRow): ChallengeRecord => ({
  id: r.id,
  title: r.title,
  description: r.description ?? '',
  imageRef: r.background_image_url,
  activityType: parseActivityType(r.activity_type),
  targetValue: r.target_value ?? 0,
  unit: r.unit === POINTS_UNIT ? r.unit : (parseUnit(r.unit) ?? r.unit ?? ''),
  startDate: r.start_date,
  endDate: r.end_date,
  state: ChallengeStateSchema.catch(CHALLENGE_DEFAULTS.state).parse(r.status),
  challengeType: ChallengeTypeSchema.catch(CHALLENGE_DEFAULTS.challengeType).parse(
    r.challenge_type,
  ),
  difficultyLevel: DifficultyLevelSchema.catch(CHALLENGE_DEFAULTS.difficultyLevel).parse(
    r.difficulty_level,
  ),
  rewardType: RewardTypeSchema.catch(CHALLENGE_DEFAULTS.rewardType).parse(r.reward_type),
  rewardValue: r.reward_value ?? CHALLENGE_DEFAULTS.rewardValue,
  maxParticipants: r.max_participants,
  rules: r.rules,
  isPublic: r.is_public ?? CHALLENGE_DEFAULTS.isPublic,
  featured: r.featured ?? false,
  creator: r.creator_id
    ? { id: r.creator_id, name: r.creator_name, avatar: r.creator_avatar }
    : null,
  clubId: r.club_id,
  clubName: r.club_name,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  participantCount: r.participant_count,
  isParticipant: r.is_participant,
  inClub: r.in_club,
});

export async function findChallenge(viewerId: string, id: string): Promise<ChallengeRecord | null> {
  const row = await db.queryOne<ChallengeRow>(sql`${selectFor(viewerId)} WHERE c.id = ${id}`);
  return row ? toRecord(row) : null;
}

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

/**
 * Challenges matching an optional text search, soonest start first, narrowed to those the viewer
 * participates in (`joined`) or also created (`joinedOrCreated`). Visibility is the caller's job.
 */
export async function queryChallenges(
  viewerId: string,
  { q, relation }: { q?: string; relation?: 'joined' | 'joinedOrCreated' },
): Promise<ChallengeRecord[]> {
  const where: Sql[] = [];
  if (q) {
    const like = `%${escapeLike(q)}%`;
    where.push(sql`(c.title ILIKE ${like} OR c.description ILIKE ${like})`);
  }
  const joined = sql`EXISTS (
    SELECT 1 FROM challenge_participants cp WHERE cp.challenge_id = c.id AND cp.user_id = ${viewerId})`;
  if (relation === 'joined') where.push(joined);
  if (relation === 'joinedOrCreated') where.push(sql`(c.creator_id = ${viewerId} OR ${joined})`);
  const rows = await db.query<ChallengeRow>(sql`
    ${selectFor(viewerId)}
    ${where.length ? sql`WHERE ${sql.join(where, sql` AND `)}` : sql.empty}
    ORDER BY c.start_date ASC, c.created_at DESC`);
  return rows.map(toRecord);
}

/** Columns the creator writes. */
export interface ChallengeFields {
  title: string;
  description: string;
  imageRef: string | null;
  activityType: ActivityType | null;
  targetValue: number;
  unit: string;
  startDate: string;
  endDate: string;
  state: ChallengeState;
  challengeType: ChallengeType;
  difficultyLevel: DifficultyLevel;
  rewardType: RewardType;
  rewardValue: number;
  maxParticipants: number | null;
  rules: string | null;
  isPublic: boolean;
}

/** Inserts a challenge (and the creator as a participant when `autoJoin`) in one transaction. */
export async function insertChallenge(
  creatorId: string,
  f: ChallengeFields & { clubId: string | null; autoJoin: boolean },
): Promise<string> {
  return transaction(async (tx) => {
    const row = await tx.one<{ id: string }>(sql`
      INSERT INTO challenges (
        title, description, creator_id, background_image_url, activity_type, target_value, unit,
        start_date, end_date, status, challenge_type, difficulty_level, reward_type, reward_value,
        max_participants, rules, is_public, auto_join, club_id
      ) VALUES (
        ${f.title}, ${f.description}, ${creatorId}, ${f.imageRef}, ${f.activityType},
        ${f.targetValue}, ${f.unit}, ${f.startDate}, ${f.endDate}, ${f.state}, ${f.challengeType},
        ${f.difficultyLevel}, ${f.rewardType}, ${f.rewardValue}, ${f.maxParticipants}, ${f.rules},
        ${f.isPublic}, ${f.autoJoin}, ${f.clubId}
      ) RETURNING id`);
    if (f.autoJoin) {
      await tx.query(sql`
        INSERT INTO challenge_participants (challenge_id, user_id) VALUES (${row.id}, ${creatorId})`);
    }
    return row.id;
  });
}

export async function updateChallengeFields(id: string, f: ChallengeFields): Promise<void> {
  await db.query(sql`
    UPDATE challenges SET
      title = ${f.title}, description = ${f.description}, background_image_url = ${f.imageRef},
      activity_type = ${f.activityType}, target_value = ${f.targetValue}, unit = ${f.unit},
      start_date = ${f.startDate}, end_date = ${f.endDate}, status = ${f.state},
      challenge_type = ${f.challengeType}, difficulty_level = ${f.difficultyLevel},
      reward_type = ${f.rewardType}, reward_value = ${f.rewardValue},
      max_participants = ${f.maxParticipants}, rules = ${f.rules}, is_public = ${f.isPublic},
      updated_at = now()
    WHERE id = ${id}`);
}

/** Deletes a challenge with its participants (the participant FK has no cascade); rates cascade. */
export async function deleteChallengeRow(id: string): Promise<void> {
  await transaction(async (tx) => {
    await tx.query(sql`DELETE FROM challenge_participants WHERE challenge_id = ${id}`);
    await tx.query(sql`DELETE FROM challenges WHERE id = ${id}`);
  });
}

/**
 * Adds a participant if the challenge is still open and not full. The challenge row is locked so
 * concurrent joins are serialized, and the capacity/window checks run in the INSERT itself (the
 * SQL form of `isOpenForJoining` in the model). Returns false when nothing was inserted (closed,
 * full, or already joined).
 */
export async function insertParticipant(challengeId: string, userId: string): Promise<boolean> {
  return transaction(async (tx) => {
    await tx.query(sql`SELECT id FROM challenges WHERE id = ${challengeId} FOR UPDATE`);
    const inserted = await tx.query<{ id: string }>(sql`
      INSERT INTO challenge_participants (challenge_id, user_id)
      SELECT c.id, ${userId} FROM challenges c
      WHERE c.id = ${challengeId}
        AND c.status <> ALL(${[...CLOSED_STATES]})
        AND c.end_date >= now()
        AND (c.max_participants IS NULL OR c.max_participants > (
          SELECT count(*) FROM challenge_participants cp WHERE cp.challenge_id = c.id))
        AND NOT EXISTS (
          SELECT 1 FROM challenge_participants cp
          WHERE cp.challenge_id = c.id AND cp.user_id = ${userId})
      ON CONFLICT DO NOTHING
      RETURNING id`);
    return inserted.length > 0;
  });
}

export async function deleteParticipant(challengeId: string, userId: string): Promise<boolean> {
  const rows = await db.query<{ id: string }>(sql`
    DELETE FROM challenge_participants
    WHERE challenge_id = ${challengeId} AND user_id = ${userId}
    RETURNING id`);
  return rows.length > 0;
}

export async function participantIds(challengeId: string): Promise<string[]> {
  const rows = await db.query<{ user_id: string }>(
    sql`SELECT user_id FROM challenge_participants WHERE challenge_id = ${challengeId}`,
  );
  return rows.map((r) => r.user_id);
}

export async function countParticipants(challengeId: string): Promise<number> {
  const row = await db.queryOne<{ n: number }>(
    sql`SELECT count(*) AS n FROM challenge_participants WHERE challenge_id = ${challengeId}`,
  );
  return row?.n ?? 0;
}
