'use client';

import { Box, CircularProgress, IconButton, Tooltip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { PhotoCamera as PhotoCameraIcon } from '@mui/icons-material';
import { useImageField } from '@/features/uploads/hooks';
import type { UploadedImage } from '@/features/uploads/model';
import { ImageInput } from '@/features/uploads/components/ImageInput';
import { ClubCover } from '@/features/clubs/components/ClubCover';

/**
 * Cover image with an upload button. The file is uploaded as soon as it is picked; the parent
 * stores the returned `key` and shows `url` as the preview.
 */
export function ClubImagePicker({
  previewUrl,
  onUploaded,
  height = 220,
}: {
  previewUrl: string | null;
  onUploaded: (image: UploadedImage) => void;
  height?: number;
}) {
  const upload = useImageField('clubs', onUploaded);

  return (
    <Box sx={{ position: 'relative', borderRadius: 2, overflow: 'hidden' }}>
      <ClubCover
        src={previewUrl}
        alt="Club cover"
        height={height}
        sx={{ opacity: previewUrl ? 1 : 0.7 }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
        }}
      >
        <Tooltip title="Upload cover image">
          <span>
            <IconButton
              component="label"
              disabled={upload.isPending}
              sx={(t) => ({
                bgcolor: alpha(t.palette.background.paper, 0.9),
                color: 'primary.main',
                boxShadow: 2,
                '&:hover': { bgcolor: 'background.paper' },
              })}
            >
              {upload.isPending ? <CircularProgress size={24} /> : <PhotoCameraIcon />}
              <ImageInput field={upload} />
            </IconButton>
          </span>
        </Tooltip>
      </Box>
    </Box>
  );
}
