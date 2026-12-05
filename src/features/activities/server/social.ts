import 'server-only';
import { db, sql, type Sql } from '@/lib/db';
import { badRequest, notFound } from '@/lib/http';
import type {
  ActivityComment,
  CommentInput,
  ReactionResult,
  ReactionType,
  SocialSummary,
} from '@/features/activities/model';
import {
  profileRefColumns,
  profileRefFrom,
  toUserSummaries,
  type ProfileRefRow,
} from '@/features/profile/server/summary';
import { activityVisibleTo } from '@/features/activities/server/policy';
import { assertCanViewActivity } from '@/features/activities/server/ops';

/** Reactions, comment and share counts for each requested activity (missing or hidden ids get empty summaries). */
export async function getSocialSummaries(
  viewerId: string,
  activityIds: string[],
): Promise<Record<string, SocialSummary>> {
  const [reactions, counts] = await Promise.all([
    db.query<ProfileRefRow & { activity_id: string; reaction_type: ReactionType }>(sql`
      SELECT r.activity_id, r.reaction_type, ${profileRefColumns('p')}
      FROM activity_reactions r
      JOIN activities a ON a.id = r.activity_id
      JOIN profiles p ON p.id = r.user_id
      WHERE r.activity_id = ANY(${activityIds}) AND ${activityVisibleTo(viewerId)}
      ORDER BY r.created_at DESC`),
    db.query<{ activity_id: string; comments: number; shares: number }>(sql`
      SELECT a.id AS activity_id,
             (SELECT count(*)::int FROM activity_comments c WHERE c.activity_id = a.id) AS comments,
             (SELECT count(*)::int FROM activity_shares s WHERE s.activity_id = a.id) AS shares
      FROM activities a WHERE a.id = ANY(${activityIds}) AND ${activityVisibleTo(viewerId)}`),
  ]);
  const users = await toUserSummaries(reactions.map(profileRefFrom));
  const result: Record<string, SocialSummary> = Object.fromEntries(
    activityIds.map((id) => [
      id,
      { reactions: {}, totalReactions: 0, viewerReaction: null, commentsCount: 0, sharesCount: 0 },
    ]),
  );
  for (const c of counts) {
    result[c.activity_id].commentsCount = c.comments;
    result[c.activity_id].sharesCount = c.shares;
  }
  for (const [i, r] of reactions.entries()) {
    const summary = result[r.activity_id];
    const group = (summary.reactions[r.reaction_type] ??= { count: 0, users: [] });
    group.count += 1;
    group.users.push(users[i]);
    summary.totalReactions += 1;
    if (r.profile_id === viewerId) summary.viewerReaction = r.reaction_type;
  }
  return result;
}

/**
 * Toggles the viewer's reaction: the same type again removes it, a different type replaces it.
 * One statement on the unique (activity_id, user_id) key, so concurrent clicks cannot duplicate.
 */
export async function toggleReaction(
  userId: string,
  activityId: string,
  reactionType: ReactionType,
): Promise<ReactionResult> {
  await assertCanViewActivity(userId, activityId);
  const row = await db.queryOne<{ reaction_type: ReactionType }>(sql`
    WITH removed AS (
      DELETE FROM activity_reactions
      WHERE activity_id = ${activityId} AND user_id = ${userId} AND reaction_type = ${reactionType}
      RETURNING id
    )
    INSERT INTO activity_reactions (activity_id, user_id, reaction_type)
    SELECT ${activityId}, ${userId}, ${reactionType}
    WHERE NOT EXISTS (SELECT 1 FROM removed)
    ON CONFLICT (activity_id, user_id)
      DO UPDATE SET reaction_type = EXCLUDED.reaction_type, updated_at = now()
    RETURNING reaction_type`);
  return { reaction: row?.reaction_type ?? null };
}

interface CommentRow extends ProfileRefRow {
  id: string;
  content: string;
  parent_comment_id: string | null;
  created_at: string;
}

/** Comments with their authors; `from` is activity_comments or a CTE with its columns. */
const selectComments = (from: Sql) => sql`
  SELECT c.id, c.content, c.parent_comment_id, c.created_at, ${profileRefColumns('p')}
  FROM ${from} c JOIN profiles p ON p.id = c.user_id`;

async function toComments(rows: CommentRow[]): Promise<ActivityComment[]> {
  const authors = await toUserSummaries(rows.map(profileRefFrom));
  return rows.map((r, i) => ({
    id: r.id,
    content: r.content,
    author: authors[i],
    parentCommentId: r.parent_comment_id,
    createdAt: r.created_at,
    replies: [],
  }));
}

/** Newest top-level comments (up to `limit`), each with its replies oldest first. */
export async function listComments(
  viewerId: string,
  activityId: string,
  limit: number,
): Promise<ActivityComment[]> {
  await assertCanViewActivity(viewerId, activityId);
  const rows = await db.query<CommentRow>(sql`
    WITH top AS (
      SELECT id FROM activity_comments
      WHERE activity_id = ${activityId} AND parent_comment_id IS NULL
      ORDER BY created_at DESC LIMIT ${limit}
    )
    ${selectComments(sql`activity_comments`)}
    WHERE c.id IN (SELECT id FROM top) OR c.parent_comment_id IN (SELECT id FROM top)
    ORDER BY c.created_at`);
  const comments = await toComments(rows);
  const top = comments.filter((c) => !c.parentCommentId);
  const byId = new Map(top.map((c) => [c.id, c]));
  for (const c of comments) if (c.parentCommentId) byId.get(c.parentCommentId)?.replies.push(c);
  return top.reverse();
}

/** Adds a comment, or a reply to a top-level comment (one level of nesting). */
export async function addComment(
  userId: string,
  activityId: string,
  input: CommentInput,
): Promise<ActivityComment> {
  await assertCanViewActivity(userId, activityId);
  if (input.parentCommentId) {
    const parent = await db.queryOne<{ parent_comment_id: string | null }>(sql`
      SELECT parent_comment_id FROM activity_comments
      WHERE id = ${input.parentCommentId} AND activity_id = ${activityId}`);
    if (!parent) throw notFound('Parent comment not found');
    if (parent.parent_comment_id) throw badRequest('Cannot reply to a reply');
  }
  const row = await db.one<CommentRow>(sql`
    WITH inserted AS (
      INSERT INTO activity_comments (activity_id, user_id, content, parent_comment_id)
      VALUES (${activityId}, ${userId}, ${input.content}, ${input.parentCommentId ?? null})
      RETURNING *
    )
    ${selectComments(sql`inserted`)}`);
  const [comment] = await toComments([row]);
  return comment;
}

/** Records that the viewer copied the activity's link (the only share the app offers). */
export async function recordShare(userId: string, activityId: string): Promise<void> {
  await assertCanViewActivity(userId, activityId);
  // share_type is CHECKed to 'internal' | 'external' (20250817080207_add_social_features.sql).
  await db.query(sql`
    INSERT INTO activity_shares (activity_id, user_id, share_type)
    VALUES (${activityId}, ${userId}, 'internal')`);
}
