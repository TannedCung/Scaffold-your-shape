'use client';

import { useRef, type ChangeEvent } from 'react';
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { Image as ImageIcon } from '@mui/icons-material';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import { useImageUpload } from '@/features/uploads/hooks';

/** Cover picker: uploads to R2 and reports the key to store plus a preview URL. */
export function CoverImageField({
  preview,
  onChange,
}: {
  preview: string | null;
  onChange: (image: string | null, preview: string | null) => void;
}) {
  const { showError } = useSnackbar();
  const upload = useImageUpload();
  const input = useRef<HTMLInputElement>(null);

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    upload.mutate(
      { file, folder: 'challenges' },
      {
        onSuccess: ({ key, url }) => onChange(key, url),
        onError: (error) => showError(error.message),
      },
    );
  };

  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
      <Box
        sx={{
          width: 120,
          height: 68,
          borderRadius: 2,
          bgcolor: 'brand.well',
          backgroundImage: preview ? `url(${preview})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'text.disabled',
        }}
      >
        {!preview && <ImageIcon />}
      </Box>
      <Stack spacing={0.5}>
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            size="small"
            onClick={() => input.current?.click()}
            disabled={upload.isPending}
            startIcon={upload.isPending ? <CircularProgress size={16} /> : null}
          >
            {preview ? 'Change cover' : 'Upload cover'}
          </Button>
          {preview && (
            <Button
              size="small"
              color="inherit"
              onClick={() => onChange(null, null)}
              disabled={upload.isPending}
            >
              Remove
            </Button>
          )}
        </Stack>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          An image up to 10 MB
        </Typography>
      </Stack>
      <input ref={input} type="file" accept="image/*" hidden onChange={onFile} />
    </Stack>
  );
}
