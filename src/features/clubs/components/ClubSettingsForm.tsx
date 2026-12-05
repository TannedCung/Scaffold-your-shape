'use client';

import { useState, type ReactNode } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  DialogActions,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useSnackbar } from '@/ui/Snackbar';
import type { UploadedImage } from '@/features/uploads/model';
import type { Club, ClubPatch } from '@/features/clubs/model';
import { useUpdateClub } from '@/features/clubs/hooks';
import { ClubImagePicker } from '@/features/clubs/components/ClubImagePicker';
import { ClubPrivacySwitch } from '@/features/clubs/components/ClubPrivacySwitch';
import { ClubDangerZone } from '@/features/clubs/components/ClubDangerZone';

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <Box>
    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: 'primary.main' }}>
      {title}
    </Typography>
    {children}
  </Box>
);

/**
 * Name, description, cover and privacy (only changed fields are sent), plus deletion for the
 * creator. Mount per edit session.
 */
export function ClubSettingsForm({ club, onDone }: { club: Club; onDone: () => void }) {
  const { showSuccess, showError } = useSnackbar();
  const update = useUpdateClub(club.id);
  const [name, setName] = useState(club.name);
  const [description, setDescription] = useState(club.description);
  const [isPrivate, setIsPrivate] = useState(club.isPrivate);
  const [cover, setCover] = useState<UploadedImage | null>(null);

  const save = () => {
    const patch: ClubPatch = {};
    if (name !== club.name) patch.name = name;
    if (description !== club.description) patch.description = description;
    if (isPrivate !== club.isPrivate) patch.isPrivate = isPrivate;
    if (cover) patch.backgroundImage = cover.key;
    update.mutate(patch, {
      onSuccess: () => {
        showSuccess('Club updated successfully!');
        onDone();
      },
      onError: (e) => showError(e.message),
    });
  };

  return (
    <>
      <Stack spacing={3} sx={{ pt: 1 }}>
        <Section title="Basic Information">
          <Stack spacing={2}>
            <TextField
              label="Club Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              required
              error={!name.trim()}
              helperText={!name.trim() ? 'Club name is required' : ''}
            />
            <TextField
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              fullWidth
              multiline
              minRows={3}
              required
              error={!description.trim()}
              helperText={!description.trim() ? 'Description is required' : ''}
            />
          </Stack>
        </Section>
        <Section title="Background Image">
          <ClubImagePicker
            previewUrl={cover?.url ?? club.backgroundImageUrl}
            onUploaded={setCover}
            height={200}
          />
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
            Recommended: 1200x400px or larger
          </Typography>
        </Section>
        <Section title="Privacy Settings">
          <ClubPrivacySwitch checked={isPrivate} onChange={setIsPrivate} />
        </Section>
        {club.canDelete && <ClubDangerZone club={club} />}
      </Stack>
      <DialogActions sx={{ px: 0, pt: 3 }}>
        <Button onClick={onDone} disabled={update.isPending}>
          Cancel
        </Button>
        <Button
          onClick={save}
          variant="contained"
          disabled={update.isPending || !name.trim() || !description.trim()}
          startIcon={update.isPending ? <CircularProgress size={16} color="inherit" /> : null}
        >
          {update.isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </DialogActions>
    </>
  );
}
