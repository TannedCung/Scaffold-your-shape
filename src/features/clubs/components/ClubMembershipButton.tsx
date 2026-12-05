'use client';

import { useState } from 'react';
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material';
import { ExitToApp as LeaveIcon, PersonAdd as JoinIcon } from '@mui/icons-material';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import type { Club } from '@/features/clubs/model';
import { useJoinClub, useLeaveClub } from '@/features/clubs/hooks';

/** Join, or leave after confirming. `compact` renders an icon button (cards). */
export function ClubMembershipButton({ club, compact = false }: { club: Club; compact?: boolean }) {
  const { showSuccess, showError } = useSnackbar();
  const join = useJoinClub();
  const leave = useLeaveClub();
  const [confirming, setConfirming] = useState(false);
  const pending = join.isPending || leave.isPending;

  const onJoin = () =>
    join.mutate(club.id, {
      onSuccess: () => showSuccess(`Joined ${club.name}`),
      onError: (e) => showError(e.message),
    });
  const onLeave = () =>
    leave.mutate(club.id, {
      onSuccess: () => showSuccess(`Left ${club.name}`),
      onError: (e) => showError(e.message),
      onSettled: () => setConfirming(false),
    });

  const label = club.isMember ? 'Leave Club' : 'Join Club';
  const icon = pending ? (
    <CircularProgress size={16} />
  ) : club.isMember ? (
    <LeaveIcon fontSize="small" />
  ) : (
    <JoinIcon fontSize="small" />
  );
  const onClick = club.isMember ? () => setConfirming(true) : onJoin;

  return (
    <>
      {compact ? (
        <Tooltip title={label}>
          <IconButton
            size="small"
            color={club.isMember ? 'error' : 'primary'}
            disabled={pending}
            onClick={onClick}
          >
            {icon}
          </IconButton>
        </Tooltip>
      ) : (
        <Button
          variant={club.isMember ? 'outlined' : 'contained'}
          color={club.isMember ? 'error' : 'primary'}
          startIcon={icon}
          disabled={pending}
          onClick={onClick}
          sx={{ fontWeight: 700, px: 4, py: 1.5 }}
        >
          {label}
        </Button>
      )}
      <Dialog open={confirming} onClose={() => setConfirming(false)}>
        <DialogTitle>Leave Club</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to leave {club.name}?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(false)} disabled={pending}>
            Cancel
          </Button>
          <Button onClick={onLeave} color="error" variant="contained" disabled={pending}>
            Leave
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
