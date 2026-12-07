'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import { useSnackbar } from '@/ui/Snackbar';
import type { Challenge } from '@/features/challenges/model';
import { useCreateChallenge, useUpdateChallenge } from '@/features/challenges/hooks';
import { ChallengeFormFields } from '@/features/challenges/components/ChallengeFormFields';
import {
  challengeValuesFrom,
  emptyChallengeValues,
  toChallengeInput,
  type ChallengeFormValues,
} from '@/features/challenges/components/challengeForm';
import { paths } from '@/config/site';

function FormDialog({
  open,
  title,
  submitLabel,
  editing,
  initial,
  pending,
  onClose,
  onSubmit,
}: {
  open: boolean;
  title: string;
  submitLabel: string;
  editing: boolean;
  initial: () => ChallengeFormValues;
  pending: boolean;
  onClose: () => void;
  onSubmit: (values: ChallengeFormValues) => void;
}) {
  const [values, setValues] = useState(initial);
  const [wasOpen, setWasOpen] = useState(open);
  const [touched, setTouched] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setValues(initial());
      setTouched(false);
    }
  }
  const { error } = toChallengeInput(values);

  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ bgcolor: 'brand.forest', color: 'common.white' }}>{title}</DialogTitle>
      <DialogContent sx={{ pt: 3 }}>
        <ChallengeFormFields
          values={values}
          onChange={(v) => {
            setValues(v);
            setTouched(true);
          }}
          editing={editing}
        />
        {touched && error && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={pending}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={() => onSubmit(values)}
          disabled={pending || !!error}
          startIcon={pending ? <CircularProgress size={20} /> : null}
        >
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function CreateChallengeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { showSuccess, showError } = useSnackbar();
  const create = useCreateChallenge();
  return (
    <FormDialog
      open={open}
      title="Create Challenge"
      submitLabel="Create Challenge"
      editing={false}
      initial={emptyChallengeValues}
      pending={create.isPending}
      onClose={onClose}
      onSubmit={(values) => {
        const { input } = toChallengeInput(values);
        if (!input) return;
        create.mutate(
          {
            ...input,
            state: values.state === 'draft' ? 'draft' : 'active',
            autoJoin: values.autoJoin,
          },
          {
            onSuccess: (challenge) => {
              showSuccess('Challenge created');
              onClose();
              router.push(paths.challenge(challenge.id));
            },
            onError: (e) => showError(e.message),
          },
        );
      }}
    />
  );
}

export function EditChallengeDialog({
  challenge,
  open,
  onClose,
}: {
  challenge: Challenge;
  open: boolean;
  onClose: () => void;
}) {
  const { showSuccess, showError } = useSnackbar();
  const update = useUpdateChallenge(challenge.id);
  return (
    <FormDialog
      open={open}
      title="Edit Challenge"
      submitLabel="Save"
      editing
      initial={() => challengeValuesFrom(challenge)}
      pending={update.isPending}
      onClose={onClose}
      onSubmit={(values) => {
        const { input } = toChallengeInput(values);
        if (!input) return;
        update.mutate(
          { ...input, state: values.state },
          {
            onSuccess: () => {
              showSuccess('Challenge updated');
              onClose();
            },
            onError: (e) => showError(e.message),
          },
        );
      }}
    />
  );
}
