'use client';

import { useState } from 'react';
import { Box, Dialog, DialogContent, DialogTitle, Tab, Tabs, Typography } from '@mui/material';
import { SupervisorAccount as SupervisorIcon } from '@mui/icons-material';
import type { Club } from '@/features/clubs/model';
import { ClubSettingsForm } from '@/features/clubs/components/ClubSettingsForm';
import { ClubMembersManager } from '@/features/clubs/components/ClubMembersManager';

/** "Manage Club" dialog for managers: settings and member roles. */
export function ClubEditDialog({
  club,
  open,
  onClose,
}: {
  club: Club;
  open: boolean;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'settings' | 'members'>('settings');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ borderBottom: 1, borderColor: 'divider', pb: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <SupervisorIcon sx={{ color: 'primary.main' }} />
          <Typography variant="h6" component="span" sx={{ fontWeight: 600 }}>
            Manage Club
          </Typography>
        </Box>
        <Tabs value={tab} onChange={(_, v: 'settings' | 'members') => setTab(v)} sx={{ mt: 2 }}>
          <Tab value="settings" label="Club Settings" sx={{ textTransform: 'none' }} />
          <Tab value="members" label="Members" sx={{ textTransform: 'none' }} />
        </Tabs>
      </DialogTitle>
      <DialogContent sx={{ pt: 3 }}>
        {tab === 'settings' ? (
          <ClubSettingsForm key={club.updatedAt} club={club} onDone={onClose} />
        ) : (
          <ClubMembersManager clubId={club.id} />
        )}
      </DialogContent>
    </Dialog>
  );
}
