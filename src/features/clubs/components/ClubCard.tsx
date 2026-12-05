'use client';

import Link from 'next/link';
import {
  Box,
  Card,
  CardActionArea,
  CardActions,
  CardContent,
  Chip,
  Typography,
} from '@mui/material';
import {
  AdminPanelSettings as AdminIcon,
  Check as CheckIcon,
  Lock as LockIcon,
  People as PeopleIcon,
  Public as PublicIcon,
} from '@mui/icons-material';
import { formatCount } from '@/ui/format';
import type { Club } from '@/features/clubs/model';
import { ClubCover } from '@/features/clubs/components/ClubCover';
import { ClubMembershipButton } from '@/features/clubs/components/ClubMembershipButton';

export function ClubCard({ club }: { club: Club }) {
  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        border: club.isMember ? 2 : 0,
        borderColor: 'primary.main',
        transition: 'transform 0.3s, box-shadow 0.3s',
        '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 },
      }}
    >
      <CardActionArea
        component={Link}
        href={`/club/${club.id}`}
        sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
      >
        <Box sx={{ position: 'relative' }}>
          <ClubCover src={club.backgroundImageUrl} alt={club.name} />
          {club.isMember && (
            <Box
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                borderRadius: '50%',
                p: 0.5,
                display: 'flex',
              }}
            >
              <CheckIcon sx={{ fontSize: 16 }} />
            </Box>
          )}
        </Box>
        <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 1,
              mb: 1,
            }}
          >
            <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
              {club.name}
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {club.role === 'admin' && (
                <Chip
                  icon={<AdminIcon fontSize="small" />}
                  label="Admin"
                  size="small"
                  color="secondary"
                />
              )}
              <Chip
                icon={
                  club.isPrivate ? <LockIcon fontSize="small" /> : <PublicIcon fontSize="small" />
                }
                label={club.isPrivate ? 'Private' : 'Public'}
                size="small"
                color={club.isPrivate ? 'default' : 'primary'}
                variant="outlined"
              />
            </Box>
          </Box>
          <Typography variant="body2" sx={{ color: 'text.secondary', flexGrow: 1 }}>
            {club.description}
          </Typography>
        </CardContent>
      </CardActionArea>
      <CardActions sx={{ justifyContent: 'space-between', px: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
          <PeopleIcon fontSize="small" />
          <Typography variant="body2">{formatCount(club.memberCount, 'member')}</Typography>
        </Box>
        <ClubMembershipButton club={club} compact />
      </CardActions>
    </Card>
  );
}
