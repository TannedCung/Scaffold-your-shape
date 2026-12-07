import { z } from 'zod';
import { route } from '@/lib/http';
import { ClubMemberQuery } from '@/features/clubs/model';
import { listMembers } from '@/features/clubs/server/ops';

const params = z.object({ id: z.guid() });

export const GET = route(
  { auth: 'user', params, query: ClubMemberQuery },
  ({ user, params, query }) => listMembers(user.id, params.id, query),
);
