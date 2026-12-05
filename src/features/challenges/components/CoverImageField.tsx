'use client';

import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { Image as ImageIcon } from '@mui/icons-material';
import { useImageField } from '@/features/uploads/hooks';
import { ImageInput } from '@/features/uploads/components/ImageInput';

/** Cover picker: uploads to R2 and reports the key to store plus a preview URL. */
export function CoverImageField({
  preview,
  onChange,
}: {
  preview: string | null;
  onChange: (image: string | null, preview: string | null) => void;
}) {
  const upload = useImageField('challenges', ({ key, url }) => onChange(key, url));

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
            component="label"
            variant="outlined"
            size="small"
            disabled={upload.isPending}
            startIcon={upload.isPending ? <CircularProgress size={16} /> : null}
          >
            {preview ? 'Change cover' : 'Upload cover'}
            <ImageInput field={upload} />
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
    </Stack>
  );
}
