'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import NextLink from 'next/link';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  Add as JoinIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  ExitToApp as LeaveIcon,
  Tune as RatesIcon,
} from '@mui/icons-material';
import { useSnackbar } from '@/ui/Snackbar';
import { POINTS_UNIT } from '@/features/points/scoring';
import type { Challenge } from '@/features/challenges/model';
import {
  useDeleteChallenge,
  useJoinChallenge,
  useLeaveChallenge,
} from '@/features/challenges/hooks';
import { EditChallengeDialog } from '@/features/challenges/components/ChallengeFormDialog';
import { paths } from '@/config/site';

function Confirm({
  open,
  title,
  body,
  confirmLabel,
  danger = false,
  pending,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  danger?: boolean;
  pending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Typography>{body}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={pending}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color={danger ? 'error' : 'primary'}
          onClick={onConfirm}
          disabled={pending}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

const onHero = {
  color: 'inherit',
  borderColor: 'currentColor',
} as const;

/** Join/leave for viewers; edit, point rates and delete for the creator (`canEdit`). */
export function ChallengeActions({ challenge: c }: { challenge: Challenge }) {
  const router = useRouter();
  const { showSuccess, showError } = useSnackbar();
  const join = useJoinChallenge(c.id);
  const leave = useLeaveChallenge(c.id);
  const remove = useDeleteChallenge();
  const [dialog, setDialog] = useState<'join' | 'leave' | 'delete' | 'edit' | null>(null);
  const close = () => setDialog(null);

  const run = (mutation: typeof join, message: string) =>
    mutation.mutate(undefined, {
      onSuccess: () => showSuccess(message),
      onError: (e) => showError(e.message),
      onSettled: close,
    });

  return (
    <>
      <Stack
        direction="row"
        spacing={2}
        sx={{ justifyContent: 'flex-end', flexWrap: 'wrap', rowGap: 1 }}
      >
        {c.canEdit && (
          <>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => setDialog('edit')}
              sx={onHero}
            >
              Edit
            </Button>
            {c.unit === POINTS_UNIT && (
              <Button
                variant="outlined"
                startIcon={<RatesIcon />}
                component={NextLink}
                href={paths.challengePointRates(c.id)}
                sx={onHero}
              >
                Point rates
              </Button>
            )}
            <Button
              variant="outlined"
              startIcon={<DeleteIcon />}
              onClick={() => setDialog('delete')}
              sx={onHero}
            >
              Delete
            </Button>
          </>
        )}
        {c.isParticipant && (
          <Button
            variant="outlined"
            startIcon={<LeaveIcon />}
            onClick={() => setDialog('leave')}
            sx={onHero}
          >
            Leave
          </Button>
        )}
        {c.canJoin && (
          <Button
            variant="contained"
            size="large"
            startIcon={<JoinIcon />}
            onClick={() => setDialog('join')}
            sx={(t) => ({
              color: 'inherit',
              bgcolor: alpha(t.palette.common.white, 0.2),
              '&:hover': { bgcolor: alpha(t.palette.common.white, 0.3) },
            })}
          >
            Join Challenge
          </Button>
        )}
      </Stack>

      <Confirm
        open={dialog === 'join'}
        title="Join Challenge"
        body={`Ready to take on "${c.title}"? Your activities in the challenge window count toward your progress.`}
        confirmLabel="Join"
        pending={join.isPending}
        onConfirm={() => run(join, 'You joined the challenge!')}
        onClose={close}
      />
      <Confirm
        open={dialog === 'leave'}
        title="Leave Challenge?"
        body="You will drop off the leaderboard. You can join again while the challenge is open."
        confirmLabel="Leave"
        danger
        pending={leave.isPending}
        onConfirm={() => run(leave, 'You left the challenge')}
        onClose={close}
      />
      <Confirm
        open={dialog === 'delete'}
        title="Delete Challenge?"
        body="This removes the challenge for every participant. This cannot be undone."
        confirmLabel="Delete"
        danger
        pending={remove.isPending}
        onConfirm={() =>
          remove.mutate(c.id, {
            onSuccess: () => {
              showSuccess('Challenge deleted');
              router.push(paths.challenges);
            },
            onError: (e) => {
              showError(e.message);
              close();
            },
          })
        }
        onClose={close}
      />
      {c.canEdit && <EditChallengeDialog challenge={c} open={dialog === 'edit'} onClose={close} />}
    </>
  );
}
