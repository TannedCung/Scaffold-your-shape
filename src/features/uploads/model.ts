import { z } from 'zod';

export const IMAGE_FOLDERS = ['avatars', 'clubs', 'challenges'] as const;
export const ImageFolder = z.enum(IMAGE_FOLDERS);
export type ImageFolder = z.infer<typeof ImageFolder>;

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/** `<folder>/<uuid>.<ext>`; older uploads used the `club-backgrounds/` folder. */
export const ImageKey = z
  .string()
  .max(512)
  .regex(/^[a-z][a-z0-9-]*\/[0-9a-f-]{36}\.[a-z0-9]{2,5}$/, 'Invalid image key');

/**
 * What an image column stores: an R2 object key returned by the upload route, or an
 * external http(s) URL (legacy rows, Google avatars).
 */
export const ImageRef = z.union([ImageKey, z.url({ protocol: /^https?$/ }).max(2048)]);

export interface UploadedImage {
  /** Store this in the entity's image column. */
  key: string;
  /** Displayable URL for an immediate preview (may expire; never store it). */
  url: string;
}
