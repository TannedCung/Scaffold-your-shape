import type { ReactElement } from 'react';
import { Chip } from '@mui/material';
import { AdminPanelSettings as AdminIcon, Person as PersonIcon } from '@mui/icons-material';
import { CLUB_ROLES, isManagerRole, type ClubRole } from '@/features/clubs/model';

const ROLE_ICONS: Record<ClubRole, ReactElement> = {
  admin: <AdminIcon fontSize="small" />,
  member: <PersonIcon fontSize="small" />,
};

export function ClubRoleChip({ role }: { role: ClubRole }) {
  return (
    <Chip
      icon={ROLE_ICONS[role]}
      label={CLUB_ROLES[role].label}
      size="small"
      color={isManagerRole(role) ? 'secondary' : 'default'}
      variant="outlined"
      sx={{ fontWeight: 600 }}
    />
  );
}
