'use client';

import { useMutation } from '@tanstack/react-query';
import { useSnackbar } from '@/ui/Snackbar';
import { uploadImage } from '@/features/uploads/client';
import type { ImageFolder, UploadedImage } from '@/features/uploads/model';

export type ImageField = ReturnType<typeof useImageField>;

/**
 * An image form field (pair it with `<ImageInput>`): a picked file is uploaded at once and
 * `onUploaded` gets the `key` to store and a `url` to preview. Upload errors go to the snackbar.
 */
export function useImageField(folder: ImageFolder, onUploaded: (image: UploadedImage) => void) {
  const { showError } = useSnackbar();
  const upload = useMutation({ mutationFn: (file: File) => uploadImage(file, folder) });
  return {
    pick: (file: File) =>
      upload.mutate(file, { onSuccess: onUploaded, onError: (e) => showError(e.message) }),
    isPending: upload.isPending,
  };
}
