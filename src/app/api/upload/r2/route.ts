import { z } from 'zod';
import { route } from '@/lib/http';
import { ImageFolder, type UploadedImage } from '@/features/uploads/model';
import { resolveImageUrl, uploadImage } from '@/features/uploads/server/storage';

/** Body is the raw image (see features/uploads/client). */
export const POST = route(
  { auth: 'user', query: z.object({ folder: ImageFolder.default('clubs') }) },
  async ({ request, query }): Promise<UploadedImage> => {
    const declaredSize = Number(request.headers.get('content-length')) || null;
    const key = await uploadImage(request.body, { folder: query.folder, declaredSize });
    return { key, url: (await resolveImageUrl(key)) ?? key };
  },
);
