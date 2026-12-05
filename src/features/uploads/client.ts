import { ApiError } from '@/lib/fetcher';
import type { ImageFolder, UploadedImage } from '@/features/uploads/model';

/** Sends the file as the raw request body so the server can check it before reading it all. */
export async function uploadImage(file: File, folder: ImageFolder): Promise<UploadedImage> {
  const response = await fetch(`/api/upload/r2?folder=${folder}`, {
    method: 'POST',
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Upload failed (${response.status})`;
    throw new ApiError(response.status, message);
  }
  return data as UploadedImage;
}
