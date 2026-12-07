import { route } from '@/lib/http';
import { SocialBatchInput } from '@/features/activities/model';
import { getSocialSummaries } from '@/features/activities/server/social';

// POST because the id list is a body; it only reads.
export const POST = route({ auth: 'user', body: SocialBatchInput }, ({ user, body }) =>
  getSocialSummaries(user.id, body.activityIds),
);
