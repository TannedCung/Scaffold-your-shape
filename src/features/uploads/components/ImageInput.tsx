'use client';

import type { ImageField } from '@/features/uploads/hooks';

/** Hidden file input for an image field; put it inside the control that opens it (`component="label"`). */
export function ImageInput({ field }: { field: ImageField }) {
  return (
    <input
      type="file"
      accept="image/*"
      hidden
      disabled={field.isPending}
      onChange={(e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (file) field.pick(file);
      }}
    />
  );
}
