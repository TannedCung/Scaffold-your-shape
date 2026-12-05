import { Chip } from '@mui/material';
import { AdminPanelSettings as AdminIcon, Person as PersonIcon } from '@mui/icons-material';
import type { ClubRole } from '@/features/clubs/model';

export function ClubRoleChip({ role }: { role: ClubRole }) {
  return (
    <Chip
      icon={role === 'admin' ? <AdminIcon /> : <PersonIcon />}
      label={role}
      size="small"
      color={role === 'admin' ? 'secondary' : 'default'}
      variant="outlined"
      sx={{ fontWeight: 600 }}
    />
  );
}
