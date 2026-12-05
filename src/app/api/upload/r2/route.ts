import { z } from 'zod';
import { HttpError, route } from '@/lib/http';
import { ImageFolder, MAX_IMAGE_BYTES, type UploadedImage } from '@/features/uploads/model';
import { resolveImageUrl, uploadImage } from '@/features/uploads/server/storage';

const MULTIPART_OVERHEAD_BYTES = 64 * 1024;

/** Body is the raw image (see features/uploads/client). */
export const POST = route(
  { auth: 'user', query: z.object({ folder: ImageFolder.default('clubs') }) },
  async ({ request, query }): Promise<UploadedImage> => {
    const declaredSize = Number(request.headers.get('content-length')) || null;
    const isMultipart = request.headers.get('content-type')?.startsWith('multipart/form-data');
    const key = isMultipart
      ? await uploadImage(await legacyMultipartFile(request, declaredSize), {
          folder: query.folder,
        })
      : await uploadImage(request.body, { folder: query.folder, declaredSize });
    return { key, url: (await resolveImageUrl(key)) ?? key };
  },
);

// Club forms not yet on useImageUpload still post FormData; parsing it buffers the body,
// so it is bounded by Content-Length first. Remove once no caller sends multipart.
async function legacyMultipartFile(request: Request, declaredSize: number | null) {
  if (!declaredSize) throw new HttpError(411, 'Content-Length required');
  if (declaredSize > MAX_IMAGE_BYTES + MULTIPART_OVERHEAD_BYTES) {
    throw new HttpError(413, 'Image exceeds size limit');
  }
  const file = (await request.formData()).get('file');
  return file instanceof File ? file.stream() : null;
}
