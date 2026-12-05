import { created, route } from '@/lib/http';
import { ChallengeInput, ChallengeListQuery } from '@/features/challenges/model';
import { createChallenge, listChallenges } from '@/features/challenges/server/ops';

export const GET = route({ auth: 'user', query: ChallengeListQuery }, ({ user, query }) =>
  listChallenges(user.id, query),
);

export const POST = route({ auth: 'user', body: ChallengeInput }, async ({ user, body }) =>
  created(await createChallenge(user.id, body)),
);
