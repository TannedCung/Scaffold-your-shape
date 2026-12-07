import { apiFetch } from '@/lib/fetcher';
import type { ImageFolder, UploadedImage } from '@/features/uploads/model';

/** Sends the file as the raw request body so the server can check it before reading it all. */
export const uploadImage = (file: File, folder: ImageFolder) =>
  apiFetch<UploadedImage>('/api/upload/r2', { method: 'POST', query: { folder }, rawBody: file });
