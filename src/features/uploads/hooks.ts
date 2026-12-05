'use client';

import { useMutation } from '@tanstack/react-query';
import { uploadImage } from '@/features/uploads/client';
import type { ImageFolder } from '@/features/uploads/model';

/** Uploads an image; store the returned `key` in the form, show `url` as the preview. */
export function useImageUpload() {
  return useMutation({
    mutationFn: ({ file, folder }: { file: File; folder: ImageFolder }) =>
      uploadImage(file, folder),
  });
}
