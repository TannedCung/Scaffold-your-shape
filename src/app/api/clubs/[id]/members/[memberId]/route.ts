import { z } from 'zod';
import { route } from '@/lib/http';
import { MemberRolePatch } from '@/features/clubs/model';
import { removeMember, setMemberRole } from '@/features/clubs/server/ops';

const params = z.object({ id: z.guid(), memberId: z.string().min(1).max(255) });

export const PATCH = route(
  { auth: 'user', params, body: MemberRolePatch },
  ({ user, params, body }) => setMemberRole(user.id, params.id, params.memberId, body.role),
);

export const DELETE = route({ auth: 'user', params }, async ({ user, params }) => {
  await removeMember(user.id, params.id, params.memberId);
  return null;
});
