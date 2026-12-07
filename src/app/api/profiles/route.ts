import { route } from '@/lib/http';
import { ProfilePatch } from '@/features/profile/model';
import { editCurrentProfile, getCurrentProfile } from '@/features/profile/server/ops';

export const GET = route({ auth: 'user' }, ({ user }) => getCurrentProfile(user));

export const PUT = route({ auth: 'user', body: ProfilePatch }, ({ user, body }) =>
  editCurrentProfile(user, body),
);
