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
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import type { Activity } from '@/features/activities/model';
import { useCreateActivity, useUpdateActivity } from '@/features/activities/hooks';
import {
  ActivityFormFields,
  emptyFormValues,
  formValuesFrom,
  toActivityInput,
  type ActivityFormValues,
} from '@/features/activities/components/ActivityFormFields';

function FormDialog({
  open,
  title,
  submitLabel,
  initial,
  pending,
  onClose,
  onSubmit,
}: {
  open: boolean;
  title: string;
  submitLabel: string;
  initial: () => ActivityFormValues;
  pending: boolean;
  onClose: () => void;
  onSubmit: (values: ActivityFormValues) => void;
}) {
  const [values, setValues] = useState(initial);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setValues(initial());
  }
  const valid = toActivityInput(values) !== null;

  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        {title}
        <IconButton color="inherit" onClick={onClose} disabled={pending} aria-label="close">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <ActivityFormFields values={values} onChange={setValues} />
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={pending}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={() => onSubmit(values)}
          disabled={pending || !valid}
          startIcon={pending ? <CircularProgress size={20} /> : null}
        >
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/** "Add activity" dialog; lists, leaderboards and stats refresh through query invalidation. */
export function CreateActivityDialog({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const { showSuccess, showError } = useSnackbar();
  const create = useCreateActivity();
  return (
    <FormDialog
      open={open}
      title="Add New Activity"
      submitLabel={create.isPending ? 'Adding...' : 'Add Activity'}
      initial={emptyFormValues}
      pending={create.isPending}
      onClose={onClose}
      onSubmit={(values) => {
        const input = toActivityInput(values);
        if (!input) return;
        create.mutate(input, {
          onSuccess: () => {
            showSuccess('Activity added successfully!');
            onSuccess?.();
            onClose();
          },
          onError: (e) => showError(e.message),
        });
      }}
    />
  );
}

/** Edit dialog for an activity the viewer owns. */
export function EditActivityDialog({
  activity,
  onClose,
}: {
  activity: Activity | null;
  onClose: () => void;
}) {
  const { showSuccess, showError } = useSnackbar();
  const update = useUpdateActivity();
  return (
    <FormDialog
      open={!!activity}
      title="Edit Activity"
      submitLabel={update.isPending ? 'Saving...' : 'Save Changes'}
      initial={() => (activity ? formValuesFrom(activity) : emptyFormValues())}
      pending={update.isPending}
      onClose={onClose}
      onSubmit={(values) => {
        const patch = toActivityInput(values);
        if (!activity || !patch) return;
        update.mutate(
          { id: activity.id, patch },
          {
            onSuccess: () => {
              showSuccess('Activity updated successfully!');
              onClose();
            },
            onError: (e) => showError(e.message),
          },
        );
      }}
    />
  );
}
