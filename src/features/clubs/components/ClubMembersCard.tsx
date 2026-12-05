'use client';

import {
  Avatar,
  Box,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Group as GroupIcon } from '@mui/icons-material';
import { DataState } from '@/ui/DataState';
import { useClubMembers } from '@/features/clubs/hooks';
import { ClubRoleChip } from '@/features/clubs/components/ClubRoleChip';

const SHOWN = 10;

/** The first members of the club with their roles. */
export function ClubMembersCard({ clubId }: { clubId: string }) {
  const members = useClubMembers(clubId);

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Typography
          variant="h6"
          sx={{ color: 'primary.main', fontWeight: 700, mb: 2, display: 'flex', gap: 1 }}
        >
          <GroupIcon />
          Club Members
        </Typography>
        <DataState query={members} isEmpty={(page) => page.items.length === 0}>
          {(page) => (
            <>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {page.items.slice(0, SHOWN).map((m) => (
                    <TableRow key={m.userId} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar
                            src={m.avatarUrl ?? undefined}
                            sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 14 }}
                          >
                            {m.name[0]}
                          </Avatar>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {m.name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <ClubRoleChip role={m.role} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {page.total > SHOWN && (
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', display: 'block', textAlign: 'center', mt: 2 }}
                >
                  Showing {SHOWN} of {page.total} members
                </Typography>
              )}
            </>
          )}
        </DataState>
      </CardContent>
    </Card>
  );
}
