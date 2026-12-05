import { z } from 'zod';
import { route } from '@/lib/http';
import { ImageKey } from '@/features/uploads/model';
import { resolveImageUrl } from '@/features/uploads/server/storage';

// Superseded by image URLs resolved into DTOs (features/uploads/server/storage);
// kept until the club/challenge image components stop calling it.
export const POST = route(
  { auth: 'user', body: z.object({ key: ImageKey }) },
  async ({ body }) => ({ url: await resolveImageUrl(body.key) }),
);
