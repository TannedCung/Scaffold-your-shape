'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { useSnackbar } from '@/ui/Snackbar';
import type { Activity } from '@/features/activities/model';
import { useDeleteActivity, useSocialSummaries } from '@/features/activities/hooks';
import { ActivityListItem } from '@/features/activities/components/ActivityListItem';
import { EditActivityDialog } from '@/features/activities/components/ActivityFormDialog';
import { SocialBar } from '@/features/activities/components/social/SocialBar';
import { paths } from '@/config/site';

/** Activities with owner actions (edit/delete, from `canEdit`) and an optional social bar. */
export function ActivityList({
  activities,
  showSocial = false,
  showAuthor = false,
  emptyMessage = 'No activities found',
}: {
  activities: Activity[];
  showSocial?: boolean;
  showAuthor?: boolean;
  emptyMessage?: string;
}) {
  const router = useRouter();
  const { showSuccess, showError } = useSnackbar();
  const social = useSocialSummaries(
    activities.map((a) => a.id),
    showSocial,
  );
  const remove = useDeleteActivity();
  const [menu, setMenu] = useState<{ anchor: HTMLElement; activity: Activity } | null>(null);
  const [editing, setEditing] = useState<Activity | null>(null);
  const [deleting, setDeleting] = useState<Activity | null>(null);

  if (activities.length === 0) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 4,
          textAlign: 'center',
          bgcolor: 'brand.well',
          border: 1,
          borderStyle: 'dashed',
          borderColor: 'divider',
        }}
      >
        <Typography variant="h6" sx={{ mb: 1, color: 'text.secondary' }}>
          {emptyMessage}
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          Start tracking your fitness journey by adding your first activity.
        </Typography>
      </Paper>
    );
  }

  const confirmDelete = () => {
    if (!deleting) return;
    remove.mutate(deleting.id, {
      onSuccess: () => showSuccess('Activity deleted'),
      onError: (e) => showError(e.message),
      onSettled: () => setDeleting(null),
    });
  };

  return (
    <>
      <Stack spacing={3}>
        {activities.map((activity) => (
          <ActivityListItem
            key={activity.id}
            activity={activity}
            showAuthor={showAuthor}
            onMenu={activity.canEdit ? (anchor) => setMenu({ anchor, activity }) : undefined}
            footer={
              showSocial ? (
                <SocialBar activity={activity} summary={social.data?.[activity.id]} />
              ) : undefined
            }
          />
        ))}
      </Stack>

      <Menu
        anchorEl={menu?.anchor}
        open={!!menu}
        onClose={() => setMenu(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={() => menu && router.push(paths.activity(menu.activity.id))}>
          <ListItemIcon>
            <ViewIcon fontSize="small" sx={{ color: 'primary.main' }} />
          </ListItemIcon>
          <ListItemText>View Details</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            setEditing(menu?.activity ?? null);
            setMenu(null);
          }}
        >
          <ListItemIcon>
            <EditIcon fontSize="small" sx={{ color: 'info.main' }} />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            setDeleting(menu?.activity ?? null);
            setMenu(null);
          }}
        >
          <ListItemIcon>
            <DeleteIcon fontSize="small" sx={{ color: 'error.main' }} />
          </ListItemIcon>
          <ListItemText slotProps={{ primary: { sx: { color: 'error.main' } } }}>
            Delete
          </ListItemText>
        </MenuItem>
      </Menu>

      <EditActivityDialog activity={editing} onClose={() => setEditing(null)} />

      <Dialog open={!!deleting} onClose={() => setDeleting(null)}>
        <DialogTitle>Delete Activity?</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this activity? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleting(null)} disabled={remove.isPending}>
            Cancel
          </Button>
          <Button onClick={confirmDelete} color="error" disabled={remove.isPending}>
            {remove.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
