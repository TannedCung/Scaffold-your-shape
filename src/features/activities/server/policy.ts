import 'server-only';
import { sql, type Sql } from '@/lib/db';

// Product rule: any signed-in user may view any activity and react to, comment on or share it
// (social, club and challenge feeds show other people's activities); only the owner may edit or
// delete it. Routes enforce "signed in" with `auth: 'user'`.

export function canEditActivity(viewerId: string, ownerId: string): boolean {
  return viewerId === ownerId;
}

/**
 * The activities (aliased `a`) `viewerId` may see. Every activity read applies it, including
 * social data and scoring, so a visibility rule changes here only.
 */
export function activityVisibleTo(_viewerId: string): Sql {
  return sql`TRUE`;
}
