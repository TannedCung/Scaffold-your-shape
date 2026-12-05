'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import {
  Avatar,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import { useCurrentProfile, useUpdateProfile } from '@/features/profile/hooks';
import type { ProfilePatch, ProfileView } from '@/features/profile/model';
import { useImageUpload } from '@/features/uploads/hooks';

interface EditProfileFormProps {
  open: boolean;
  onClose: () => void;
}

export default function EditProfileForm({ open, onClose }: EditProfileFormProps) {
  const { data: profile } = useCurrentProfile();
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          p: 2,
        }}
      >
        <Typography variant="h6" component="span">
          Edit Profile
        </Typography>
        <IconButton edge="end" color="inherit" onClick={onClose} aria-label="close">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      {profile ? (
        <ProfileFields profile={profile} onClose={onClose} />
      ) : (
        <DialogContent sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </DialogContent>
      )}
    </Dialog>
  );
}

// Mounted fresh each time the dialog opens, so fields start from the saved profile.
function ProfileFields({ profile, onClose }: { profile: ProfileView; onClose: () => void }) {
  const { showSuccess, showError } = useSnackbar();
  const updateProfile = useUpdateProfile();
  const upload = useImageUpload();
  const fileInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(profile.name ?? '');
  const [bio, setBio] = useState(profile.bio ?? '');
  const [avatarText, setAvatarText] = useState(profile.avatarUrl ?? '');
  const [avatarPreview, setAvatarPreview] = useState(profile.avatarUrl);
  // Only sent when changed: the displayed URL may be a short-lived signed URL.
  const [avatarRef, setAvatarRef] = useState<string | null | undefined>(undefined);

  const onAvatarText = (text: string) => {
    setAvatarText(text);
    setAvatarPreview(text || null);
    setAvatarRef(text.trim() || null);
  };

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    upload.mutate(
      { file, folder: 'avatars' },
      {
        onSuccess: ({ key, url }) => {
          setAvatarRef(key);
          setAvatarPreview(url);
          setAvatarText('');
        },
        onError: (error) => showError(error.message),
      },
    );
  };

  const save = () => {
    const patch: ProfilePatch = { name, bio: bio.trim() || null };
    if (avatarRef !== undefined) patch.avatarUrl = avatarRef;
    updateProfile.mutate(patch, {
      onSuccess: () => {
        showSuccess('Profile updated');
        onClose();
      },
      onError: (error) => showError(error.message),
    });
  };

  const busy = updateProfile.isPending || upload.isPending;

  return (
    <>
      <DialogContent sx={{ pt: 3 }}>
        <Stack spacing={3} sx={{ mt: 1 }}>
          <TextField
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
          />
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <Avatar src={avatarPreview ?? undefined} sx={{ width: 64, height: 64 }} />
            <Button
              variant="outlined"
              onClick={() => fileInput.current?.click()}
              disabled={busy}
              startIcon={upload.isPending ? <CircularProgress size={18} /> : null}
            >
              Upload photo
            </Button>
            {avatarPreview && (
              <Button color="inherit" onClick={() => onAvatarText('')} disabled={busy}>
                Remove
              </Button>
            )}
            <input ref={fileInput} type="file" accept="image/*" hidden onChange={onFile} />
          </Stack>
          <TextField
            label="Avatar URL"
            value={avatarText}
            onChange={(e) => onAvatarText(e.target.value)}
            fullWidth
            placeholder="https://example.com/your-image.jpg"
            helperText="Or paste a link to your profile picture"
          />
          <TextField
            label="Bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            fullWidth
            multiline
            rows={4}
            placeholder="Tell us about yourself and your fitness journey"
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={updateProfile.isPending}>
          Cancel
        </Button>
        <Button
          onClick={save}
          variant="contained"
          disabled={busy || !name.trim()}
          startIcon={updateProfile.isPending ? <CircularProgress size={20} /> : null}
        >
          {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </DialogActions>
    </>
  );
}
