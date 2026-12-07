'use client';

import { useState } from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { EmojiEvents as TrophyIcon } from '@mui/icons-material';
import { DataState } from '@/ui/DataState';
import type { Club } from '@/features/clubs/model';
import { useClub } from '@/features/clubs/hooks';
import { ClubHeader } from '@/features/clubs/components/ClubHeader';
import { ClubOverview } from '@/features/clubs/components/ClubOverview';
import { ClubActivityFeed } from '@/features/clubs/components/ClubActivityFeed';
import { ClubLeaderboard } from '@/features/clubs/components/ClubLeaderboard';
import { ClubMembersCard } from '@/features/clubs/components/ClubMembersCard';
import { ClubEditDialog } from '@/features/clubs/components/ClubEditDialog';

function JoinPrompt() {
  return (
    <Paper
      elevation={0}
      sx={(t) => ({
        p: 6,
        textAlign: 'center',
        bgcolor: alpha(t.palette.primary.main, 0.08),
        border: 1,
        borderColor: alpha(t.palette.primary.main, 0.2),
        borderRadius: 3,
        maxWidth: 700,
        mx: 'auto',
      })}
    >
      <TrophyIcon sx={{ fontSize: 80, mb: 3, color: 'primary.main', opacity: 0.8 }} />
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 800, color: 'primary.main' }}>
        Join the Club to See Activities
      </Typography>
      <Typography sx={{ color: 'text.secondary', maxWidth: 400, mx: 'auto' }}>
        Connect with fellow members, view their activities, and stay motivated together.
      </Typography>
    </Paper>
  );
}

function ClubDetail({ club }: { club: Club }) {
  const [editing, setEditing] = useState(false);

  return (
    <>
      <ClubHeader club={club} />
      <Box sx={{ maxWidth: 1400, mx: 'auto', px: { xs: 2, sm: 3 } }}>
        <ClubOverview club={club} onEdit={() => setEditing(true)} />
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, lg: 8 }}>
            {club.canViewActivity ? <ClubActivityFeed clubId={club.id} /> : <JoinPrompt />}
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            {club.canViewActivity && (
              <Box sx={{ mb: 4 }}>
                <ClubLeaderboard clubId={club.id} />
              </Box>
            )}
            {club.canViewMembers && <ClubMembersCard clubId={club.id} />}
          </Grid>
        </Grid>
      </Box>
      {club.canManage && (
        <ClubEditDialog club={club} open={editing} onClose={() => setEditing(false)} />
      )}
    </>
  );
}

/** Club page: header, overview and actions, member feed, leaderboard and members. */
export function ClubDetailView({ clubId }: { clubId: string }) {
  const club = useClub(clubId);
  return (
    <Box sx={{ pb: 4 }}>
      <DataState query={club}>{(data) => <ClubDetail club={data} />}</DataState>
    </Box>
  );
}
