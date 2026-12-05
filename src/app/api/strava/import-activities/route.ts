import { route } from '@/lib/http';
import { StravaImportInput } from '@/features/strava/model';
import { importFromStrava } from '@/features/strava/server/import';

export const POST = route({ auth: 'user', body: StravaImportInput }, ({ user, body }) =>
  importFromStrava(user.id, body),
);
