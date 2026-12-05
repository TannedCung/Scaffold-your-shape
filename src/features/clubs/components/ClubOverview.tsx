'use client';

import Link from 'next/link';
import { Avatar, Box, Button, Card, CardContent, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  Edit as EditIcon,
  EmojiEvents as TrophyIcon,
  People as PeopleIcon,
  Tune as RatesIcon,
} from '@mui/icons-material';
import { formatNumber } from '@/ui/format';
import type { Club } from '@/features/clubs/model';
import { ClubMembershipButton } from '@/features/clubs/components/ClubMembershipButton';
import { paths } from '@/config/site';

/** Member count, description and the viewer's actions (join/leave, edit, point rates). */
export function ClubOverview({ club, onEdit }: { club: Club; onEdit: () => void }) {
  return (
    <>
      <Card
        sx={(t) => ({
          mb: 3,
          border: 1,
          borderColor: alpha(t.palette.primary.main, 0.12),
        })}
      >
        <CardContent sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
            <PeopleIcon sx={{ fontSize: 28 }} />
          </Avatar>
          <Box>
            <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 900, lineHeight: 1 }}>
              {formatNumber(club.memberCount, 0)}
            </Typography>
            <Typography sx={{ color: 'primary.dark', fontWeight: 600 }}>
              Member{club.memberCount === 1 ? '' : 's'}
            </Typography>
          </Box>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: 'primary.main', mb: 2, display: 'flex', gap: 1 }}
          >
            <TrophyIcon />
            Club Goal
          </Typography>
          <Typography sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
            {club.description}
          </Typography>
        </CardContent>
      </Card>

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <ClubMembershipButton club={club} />
        {club.canManage && (
          <>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={onEdit}
              sx={{ fontWeight: 700, px: 4, py: 1.5 }}
            >
              Edit Club
            </Button>
            <Button
              variant="outlined"
              startIcon={<RatesIcon />}
              component={Link}
              href={paths.clubPointRates(club.id)}
              sx={{ fontWeight: 700, px: 4, py: 1.5 }}
            >
              Point Rates
            </Button>
          </>
        )}
      </Box>
    </>
  );
}
