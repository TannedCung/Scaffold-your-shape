'use client';

import { useId, type ReactNode } from 'react';
import { Box, CircularProgress, IconButton, Tooltip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { PhotoCamera as PhotoCameraIcon } from '@mui/icons-material';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import { useImageUpload } from '@/features/uploads/hooks';
import type { UploadedImage } from '@/features/uploads/model';
import { ClubCover } from '@/features/clubs/components/ClubCover';

/**
 * Cover image with an upload button. The file is uploaded as soon as it is picked; the parent
 * stores the returned `key` and shows `url` as the preview.
 */
export function ClubImagePicker({
  previewUrl,
  onUploaded,
  disabled = false,
  height = 220,
  hint,
}: {
  previewUrl: string | null;
  onUploaded: (image: UploadedImage) => void;
  disabled?: boolean;
  height?: number;
  hint?: ReactNode;
}) {
  const inputId = useId();
  const upload = useImageUpload();
  const { showError } = useSnackbar();

  const pick = (file: File | undefined) => {
    if (!file) return;
    upload.mutate(
      { file, folder: 'clubs' },
      { onSuccess: onUploaded, onError: (e) => showError(e.message) },
    );
  };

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
        <input
          id={inputId}
          type="file"
          accept="image/*"
          hidden
          disabled={disabled || upload.isPending}
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <label htmlFor={inputId}>
          <Tooltip title="Upload cover image">
            <span>
              <IconButton
                component="span"
                disabled={disabled || upload.isPending}
                sx={(t) => ({
                  bgcolor: alpha(t.palette.background.paper, 0.9),
                  color: 'primary.main',
                  boxShadow: 2,
                  '&:hover': { bgcolor: 'background.paper' },
                })}
              >
                {upload.isPending ? <CircularProgress size={24} /> : <PhotoCameraIcon />}
              </IconButton>
            </span>
          </Tooltip>
        </label>
        {hint}
      </Box>
    </Box>
  );
}
