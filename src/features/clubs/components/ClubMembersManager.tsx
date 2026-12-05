'use client';

import { useState } from 'react';
import {
  Avatar,
  Box,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  AdminPanelSettings as AdminIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import { DataState } from '@/ui/DataState';
import { formatDate } from '@/ui/format';
import type { ClubMember } from '@/features/clubs/model';
import { useClubMembers, useRemoveMember, useSetMemberRole } from '@/features/clubs/hooks';
import { ClubRoleChip } from '@/features/clubs/components/ClubRoleChip';

/** Promote, demote and remove members (the server keeps at least one admin). */
export function ClubMembersManager({ clubId }: { clubId: string }) {
  const { showSuccess, showError } = useSnackbar();
  const members = useClubMembers(clubId);
  const setRole = useSetMemberRole(clubId);
  const remove = useRemoveMember(clubId);
  const [menu, setMenu] = useState<{ anchor: HTMLElement; member: ClubMember } | null>(null);
  const pending = setRole.isPending || remove.isPending;

  const changeRole = (member: ClubMember) => {
    const role = member.role === 'admin' ? 'member' : 'admin';
    setMenu(null);
    setRole.mutate(
      { userId: member.userId, role },
      {
        onSuccess: () =>
          showSuccess(`${member.name} is now ${role === 'admin' ? 'an admin' : 'a member'}`),
        onError: (e) => showError(e.message),
      },
    );
  };

  const removeMember = (member: ClubMember) => {
    setMenu(null);
    remove.mutate(member.userId, {
      onSuccess: () => showSuccess(`${member.name} was removed from the club`),
      onError: (e) => showError(e.message),
    });
  };

  return (
    <Box sx={{ pt: 1 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Manage club members and their roles.
      </Typography>
      <DataState
        query={members}
        isEmpty={(page) => page.items.length === 0}
        empty={
          <Typography sx={{ color: 'text.secondary', py: 4, textAlign: 'center' }}>
            No members found
          </Typography>
        }
      >
        {(page) => (
          <List sx={{ bgcolor: 'brand.well', borderRadius: 2, p: 1 }}>
            {page.items.map((member) => (
              <ListItem
                key={member.userId}
                sx={{
                  bgcolor: 'background.paper',
                  borderRadius: 1,
                  mb: 1,
                  '&:last-child': { mb: 0 },
                  border: 1,
                  borderColor: 'divider',
                }}
                secondaryAction={
                  <Tooltip title="Member Actions">
                    <IconButton
                      size="small"
                      disabled={pending}
                      onClick={(e) => setMenu({ anchor: e.currentTarget, member })}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Tooltip>
                }
              >
                <ListItemAvatar>
                  <Avatar src={member.avatarUrl ?? undefined} sx={{ bgcolor: 'primary.main' }}>
                    {member.name[0]?.toUpperCase()}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography component="span" sx={{ fontWeight: 500 }}>
                        {member.name}
                      </Typography>
                      <ClubRoleChip role={member.role} />
                    </Box>
                  }
                  secondary={`Joined ${formatDate(member.joinedAt)}`}
                />
              </ListItem>
            ))}
          </List>
        )}
      </DataState>

      <Menu anchorEl={menu?.anchor} open={!!menu} onClose={() => setMenu(null)}>
        {menu && (
          <MenuItem onClick={() => changeRole(menu.member)} sx={{ gap: 1 }}>
            {menu.member.role === 'member' ? (
              <>
                <AdminIcon fontSize="small" sx={{ color: 'primary.main' }} />
                Promote to Admin
              </>
            ) : (
              <>
                <PersonIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                Demote to Member
              </>
            )}
          </MenuItem>
        )}
        {menu && (
          <MenuItem onClick={() => removeMember(menu.member)} sx={{ gap: 1, color: 'error.main' }}>
            <DeleteIcon fontSize="small" />
            Remove from Club
          </MenuItem>
        )}
      </Menu>
    </Box>
  );
}
