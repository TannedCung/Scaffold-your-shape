import 'server-only';
import { sql, type Sql } from '@/lib/db';

// Product rules:
// - Viewing: any signed-in user may view any activity and react to, comment on or share it
//   (social, club and challenge feeds show other people's activities); only the owner may edit
//   or delete it. Routes enforce "signed in" with `auth: 'user'`.
// - Counting: every activity of a participant counts towards club leaderboards and challenge
//   progress, whoever is looking. Aggregates reveal no activity details, so this rule is separate
//   from viewing and must not depend on the viewer.

export function canEditActivity(viewerId: string, ownerId: string): boolean {
  return viewerId === ownerId;
}

/**
 * The activities (aliased `a`) `viewerId` may see. Every read that shows activities applies it,
 * including social data, so a visibility rule changes here only.
 */
export function activityVisibleTo(_viewerId: string): Sql {
  return sql`TRUE`;
}

/** The activities (aliased `a`) that count towards leaderboards and challenge progress. */
export function activityCounts(): Sql {
  return sql`TRUE`;
}
