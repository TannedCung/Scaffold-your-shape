'use client';

import { useState } from 'react';
import { Avatar, Box, CardContent, IconButton, Tooltip, Typography } from '@mui/material';
import { Edit as EditIcon } from '@mui/icons-material';
import { formatDate } from '@/ui/format';
import type { ProfileView } from '@/features/profile/model';
import EditProfileForm from '@/features/profile/components/EditProfileForm';
import { StravaConnectPanel } from '@/features/strava/components/StravaConnectPanel';

/** Cover, avatar (with edit), Strava panel, name, email, join date and bio. */
export function ProfileHeader({ profile }: { profile: ProfileView }) {
  const [editing, setEditing] = useState(false);
  return (
    <>
      <Box
        sx={(theme) => ({
          height: 200,
          background: `linear-gradient(135deg, ${theme.palette.brand.pine} 0%, ${theme.palette.brand.forest} 100%)`,
        })}
      />
      <CardContent sx={{ mt: -10, pb: 3 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '3fr 9fr' },
            gap: 3,
            alignItems: 'center',
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <Box sx={{ position: 'relative' }}>
              <Avatar
                src={profile.avatarUrl ?? undefined}
                alt={profile.name ?? 'Profile picture'}
                sx={{
                  width: 160,
                  height: 160,
                  border: 4,
                  borderColor: 'background.paper',
                  boxShadow: 2,
                }}
              />
              <Tooltip title="Edit Profile">
                <IconButton
                  size="small"
                  onClick={() => setEditing(true)}
                  sx={{
                    position: 'absolute',
                    bottom: 5,
                    right: 5,
                    width: 36,
                    height: 36,
                    bgcolor: 'background.paper',
                    boxShadow: 2,
                    '&:hover': { bgcolor: 'brand.well' },
                  }}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
            <StravaConnectPanel connected={profile.stravaConnected} />
          </Box>
          <Box sx={{ mt: { xs: 0, md: 10 } }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
              {profile.name ?? 'Your Profile'}
            </Typography>
            <Typography variant="body1" gutterBottom sx={{ color: 'text.secondary' }}>
              {profile.email} • Joined{' '}
              {formatDate(profile.createdAt, { month: 'long', year: 'numeric' })}
            </Typography>
            <Typography variant="body1" sx={{ mt: 1 }}>
              {profile.bio ?? 'Add a bio to tell others about yourself and your fitness journey.'}
            </Typography>
          </Box>
        </Box>
      </CardContent>
      <EditProfileForm open={editing} onClose={() => setEditing(false)} />
    </>
  );
}
