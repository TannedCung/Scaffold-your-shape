import 'server-only';
import { db, sql, type Db, type Sql, containsPattern } from '@/lib/db';
import { resolveImageUrl } from '@/features/uploads/server/storage';
import {
  profileRefColumns,
  profileRefFrom,
  toUserSummaries,
  type ProfileRefRow,
} from '@/features/profile/server/summary';
import {
  MANAGER_ROLES,
  type Club,
  type ClubInput,
  type ClubMember,
  type ClubPatch,
  type ClubRole,
} from '@/features/clubs/model';

export type ClubRecord = Omit<
  Club,
  | 'isMember'
  | 'role'
  | 'joinedAt'
  | 'canViewActivity'
  | 'canManage'
  | 'canViewMembers'
  | 'canViewRates'
  | 'canEditRates'
  | 'canDelete'
>;

export interface ClubWithRole {
  club: ClubRecord;
  role: ClubRole | null;
  joinedAt: string | null;
}

interface ClubRow {
  id: string;
  name: string;
  description: string | null;
  creator_id: string | null;
  background_image_url: string | null;
  member_count: number;
  is_private: boolean | null;
  created_at: string;
  updated_at: string | null;
  viewer_role: ClubRole | null;
  viewer_joined_at: string | null;
}

const selectClubs = (viewerId: string) => sql`
  SELECT c.id, c.name, c.description, c.creator_id, c.background_image_url,
         (SELECT count(*)::int FROM club_members m WHERE m.club_id = c.id) AS member_count,
         c.is_private, c.created_at, c.updated_at, cm.role AS viewer_role,
         cm.joined_at AS viewer_joined_at
  FROM clubs c
  LEFT JOIN club_members cm ON cm.club_id = c.id AND cm.user_id = ${viewerId}`;

async function toClub(r: ClubRow): Promise<ClubWithRole> {
  const backgroundImageUrl = await resolveImageUrl(r.background_image_url);
  return {
    club: {
      id: r.id,
      name: r.name,
      description: r.description ?? '',
      creatorId: r.creator_id,
      backgroundImageUrl,
      memberCount: r.member_count,
      isPrivate: r.is_private ?? false,
      createdAt: r.created_at,
      updatedAt: r.updated_at ?? r.created_at,
    },
    role: r.viewer_role,
    joinedAt: r.viewer_joined_at,
  };
}

interface ClubFilters {
  /** Only the viewer's clubs (most recently joined first); otherwise every club, newest first. */
  mineOnly: boolean;
  /** Text contained in the name or description (case-insensitive). */
  q?: string;
  isPrivate?: boolean;
  /** null = no limit (Postgres `LIMIT NULL`). */
  limit: number | null;
  offset: number;
}

export async function queryClubs(viewerId: string, f: ClubFilters): Promise<ClubWithRole[]> {
  const where: Sql[] = [];
  if (f.mineOnly) where.push(sql`cm.user_id IS NOT NULL`);
  if (f.q) {
    const like = containsPattern(f.q);
    where.push(sql`(c.name ILIKE ${like} OR c.description ILIKE ${like})`);
  }
  if (f.isPrivate !== undefined) where.push(sql`COALESCE(c.is_private, false) = ${f.isPrivate}`);
  const rows = await db.query<ClubRow>(sql`
    ${selectClubs(viewerId)}
    ${where.length ? sql`WHERE ${sql.join(where, sql` AND `)}` : sql.empty}
    ORDER BY ${f.mineOnly ? sql`cm.joined_at DESC` : sql`c.created_at DESC`}, c.id
    LIMIT ${f.limit} OFFSET ${f.offset}`);
  return Promise.all(rows.map(toClub));
}

export async function findClub(id: string, viewerId: string): Promise<ClubWithRole | null> {
  const row = await db.queryOne<ClubRow>(sql`${selectClubs(viewerId)} WHERE c.id = ${id}`);
  return row ? toClub(row) : null;
}

export async function insertClub(tx: Db, creatorId: string, input: ClubInput): Promise<string> {
  const row = await tx.one<{ id: string }>(sql`
    INSERT INTO clubs (name, description, creator_id, is_private, background_image_url)
    VALUES (${input.name}, ${input.description}, ${creatorId}, ${input.isPrivate ?? false},
            ${input.backgroundImage ?? null})
    RETURNING id`);
  return row.id;
}

const PATCH_COLUMNS: Record<keyof ClubPatch, string> = {
  name: 'name',
  description: 'description',
  isPrivate: 'is_private',
  backgroundImage: 'background_image_url',
};

export async function updateClubFields(id: string, patch: ClubPatch): Promise<void> {
  const sets: Sql[] = (Object.keys(PATCH_COLUMNS) as (keyof ClubPatch)[])
    .filter((k) => patch[k] !== undefined)
    .map((k) => sql`${sql.raw(PATCH_COLUMNS[k])} = ${patch[k]}`);
  await db.query(sql`
    UPDATE clubs SET ${sql.join([...sets, sql`updated_at = now()`])} WHERE id = ${id}`);
}

/** Members and point rates cascade in the DB. */
export async function deleteClubRow(id: string): Promise<void> {
  await db.query(sql`DELETE FROM clubs WHERE id = ${id}`);
}

/** Locks the club row so concurrent role/membership changes are serialized. */
export async function lockClub(tx: Db, clubId: string): Promise<void> {
  await tx.query(sql`SELECT id FROM clubs WHERE id = ${clubId} FOR UPDATE`);
}

/** SQL boolean: `userId` is a member of the club whose id is the expression `clubId`. */
export const isClubMemberSql = (clubId: Sql, userId: string): Sql => sql`
  EXISTS (SELECT 1 FROM club_members m WHERE m.club_id = ${clubId} AND m.user_id = ${userId})`;

export async function isClubMember(clubId: string, userId: string): Promise<boolean> {
  return (await findRole(db, clubId, userId)) !== null;
}

export async function findRole(q: Db, clubId: string, userId: string): Promise<ClubRole | null> {
  const row = await q.queryOne<{ role: ClubRole }>(
    sql`SELECT role FROM club_members WHERE club_id = ${clubId} AND user_id = ${userId}`,
  );
  return row?.role ?? null;
}

export async function countManagers(q: Db, clubId: string): Promise<number> {
  const row = await q.queryOne<{ n: number }>(sql`
    SELECT count(*)::int AS n FROM club_members
    WHERE club_id = ${clubId} AND role = ANY(${MANAGER_ROLES})`);
  return row?.n ?? 0;
}

/** Adds a membership unless one exists; returns false if the user was already a member. */
export async function insertMember(
  q: Db,
  clubId: string,
  userId: string,
  role: ClubRole,
): Promise<boolean> {
  const rows = await q.query(sql`
    INSERT INTO club_members (club_id, user_id, role)
    VALUES (${clubId}, ${userId}, ${role})
    ON CONFLICT (club_id, user_id) DO NOTHING
    RETURNING id`);
  return rows.length > 0;
}

export async function deleteMember(q: Db, clubId: string, userId: string): Promise<void> {
  await q.query(sql`DELETE FROM club_members WHERE club_id = ${clubId} AND user_id = ${userId}`);
}

export async function updateMemberRole(
  q: Db,
  clubId: string,
  userId: string,
  role: ClubRole,
): Promise<void> {
  await q.query(
    sql`UPDATE club_members SET role = ${role} WHERE club_id = ${clubId} AND user_id = ${userId}`,
  );
}

interface MemberRow extends ProfileRefRow {
  role: ClubRole;
  joined_at: string;
  total_count: number;
}

const SELECT_MEMBERS = sql`
  SELECT ${profileRefColumns('p')}, cm.role, cm.joined_at, count(*) OVER () AS total_count
  FROM club_members cm
  JOIN profiles p ON p.id = cm.user_id`;

async function toMembers(rows: MemberRow[]): Promise<ClubMember[]> {
  const users = await toUserSummaries(rows.map(profileRefFrom));
  return rows.map((r, i) => ({
    userId: r.profile_id,
    name: users[i].name,
    avatarUrl: users[i].avatarUrl,
    role: r.role,
    joinedAt: r.joined_at,
  }));
}

/** Members in join order. */
export async function queryMembers(
  clubId: string,
  { limit, offset }: { limit: number; offset: number },
): Promise<{ items: ClubMember[]; total: number }> {
  const rows = await db.query<MemberRow>(sql`
    ${SELECT_MEMBERS} WHERE cm.club_id = ${clubId}
    ORDER BY cm.joined_at, cm.user_id
    LIMIT ${limit} OFFSET ${offset}`);
  return { items: await toMembers(rows), total: rows[0]?.total_count ?? 0 };
}

export async function findMember(clubId: string, userId: string): Promise<ClubMember | null> {
  const rows = await db.query<MemberRow>(
    sql`${SELECT_MEMBERS} WHERE cm.club_id = ${clubId} AND cm.user_id = ${userId}`,
  );
  return (await toMembers(rows))[0] ?? null;
}

export async function memberIds(clubId: string): Promise<string[]> {
  const rows = await db.query<{ user_id: string }>(
    sql`SELECT user_id FROM club_members WHERE club_id = ${clubId}`,
  );
  return rows.map((r) => r.user_id);
}
