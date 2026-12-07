'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, Typography } from '@mui/material';
import { DeleteForever as DeleteIcon } from '@mui/icons-material';
import { useSnackbar } from '@/ui/Snackbar';
import { paths } from '@/config/site';
import type { Club } from '@/features/clubs/model';
import { useDeleteClub } from '@/features/clubs/hooks';
import { ClubConfirmDialog } from '@/features/clubs/components/ClubConfirmDialog';

/** Deleting the club (creator only), confirmed first; then back to the clubs list. */
export function ClubDangerZone({ club }: { club: Club }) {
  const { showSuccess, showError } = useSnackbar();
  const router = useRouter();
  const remove = useDeleteClub();
  const [confirming, setConfirming] = useState(false);

  const onDelete = () =>
    remove.mutate(club.id, {
      onSuccess: () => {
        showSuccess(`${club.name} was deleted`);
        router.push(paths.clubs);
      },
      onError: (e) => {
        showError(e.message);
        setConfirming(false);
      },
    });

  return (
    <Box sx={{ border: 1, borderColor: 'error.main', borderRadius: 2, p: 2 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'error.main', mb: 1 }}>
        Danger Zone
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
        Deleting the club removes its members and point rates. This cannot be undone.
      </Typography>
      <Button
        variant="outlined"
        color="error"
        startIcon={<DeleteIcon />}
        onClick={() => setConfirming(true)}
      >
        Delete Club
      </Button>
      <ClubConfirmDialog
        open={confirming}
        title="Delete Club"
        body={`Delete ${club.name} for everyone? This cannot be undone.`}
        confirmLabel="Delete"
        pending={remove.isPending}
        onConfirm={onDelete}
        onClose={() => setConfirming(false)}
      />
    </Box>
  );
}
