import { created, route } from '@/lib/http';
import { ClubInput, ClubListQuery } from '@/features/clubs/model';
import { createClub, listClubs } from '@/features/clubs/server/ops';

export const GET = route({ auth: 'user', query: ClubListQuery }, ({ user, query }) =>
  listClubs(user.id, query.scope, query.q),
);

export const POST = route({ auth: 'user', body: ClubInput }, async ({ user, body }) =>
  created(await createClub(user.id, body)),
);
