'use client';

import { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import type { UploadedImage } from '@/features/uploads/model';
import type { Club } from '@/features/clubs/model';
import { useCreateClub } from '@/features/clubs/hooks';
import { ClubImagePicker } from '@/features/clubs/components/ClubImagePicker';
import { ClubPrivacySwitch } from '@/features/clubs/components/ClubPrivacySwitch';

export function CreateClubForm({ onCreated }: { onCreated?: (club: Club) => void }) {
  const { showSuccess, showError } = useSnackbar();
  const create = useCreateClub();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [cover, setCover] = useState<UploadedImage | null>(null);

  const submit = () =>
    create.mutate(
      { name, description, isPrivate, backgroundImage: cover?.key ?? null },
      {
        onSuccess: (club) => {
          showSuccess('Club created successfully!');
          onCreated?.(club);
        },
        onError: (e) => showError(e.message),
      },
    );

  return (
    <>
      <ClubImagePicker previewUrl={cover?.url ?? null} onUploaded={setCover} height={240} />
      <Box sx={{ p: 3 }}>
        <Stack spacing={3}>
          <TextField
            label="Club Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            required
            placeholder="Enter your club name"
          />
          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            required
            multiline
            rows={3}
            placeholder="Describe your club's purpose and activities"
            helperText="Tell members what your club is about"
          />
          <Divider />
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1, color: 'primary.dark', fontWeight: 600 }}>
              Privacy Settings
            </Typography>
            <ClubPrivacySwitch checked={isPrivate} onChange={setIsPrivate} />
          </Box>
          <Button
            onClick={submit}
            disabled={create.isPending || !name.trim() || !description.trim()}
            variant="contained"
            size="large"
            fullWidth
            startIcon={create.isPending ? <CircularProgress size={20} color="inherit" /> : null}
          >
            {create.isPending ? 'Creating Club...' : 'Create Club'}
          </Button>
          <Typography variant="caption" sx={{ textAlign: 'center', color: 'text.secondary' }}>
            By creating a club, you become the admin and can manage members and settings.
          </Typography>
        </Stack>
      </Box>
    </>
  );
}
