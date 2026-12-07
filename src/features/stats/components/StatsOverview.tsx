'use client';

import type { ReactNode } from 'react';
import { Box, Card, Typography } from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  FitnessCenter as WorkoutIcon,
  Groups as ClubsIcon,
} from '@mui/icons-material';
import { formatDistance, formatNumber } from '@/ui/format';
import type { ProfileStats } from '@/features/stats/model';
import { CLUB_ROLE_LIST, CLUB_ROLES } from '@/features/clubs/model';
import { ChallengeProgressList } from '@/features/challenges/components/ChallengeProgressList';

function Section({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <Box>
      <Typography
        variant="h6"
        gutterBottom
        sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}
      >
        {icon}
        {title}
      </Typography>
      <Card variant="outlined">{children}</Card>
    </Box>
  );
}

const ROW_COLORS = ['primary.main', 'secondary.main', 'success.main', 'warning.main'];

function Rows({ rows }: { rows: { label: string; value: string }[] }) {
  return rows.map((row, i) => (
    <Box
      key={row.label}
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        p: 2,
        '&:not(:last-child)': { borderBottom: 1, borderColor: 'divider' },
      }}
    >
      <Typography sx={{ fontWeight: 500 }}>{row.label}</Typography>
      <Typography
        variant="h6"
        sx={{ fontWeight: 'bold', color: ROW_COLORS[i % ROW_COLORS.length] }}
      >
        {row.value}
      </Typography>
    </Box>
  ));
}

/** Activity, club and challenge summary tables. */
export function StatsOverview({ stats }: { stats: ProfileStats }) {
  return (
    <Box sx={{ display: 'grid', gap: 4 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4 }}>
        <Section icon={<WorkoutIcon />} title="Activities Statistics">
          <Rows
            rows={[
              { label: 'Total Activities', value: formatNumber(stats.totalActivities) },
              { label: 'Total Distance', value: formatDistance(stats.totalDistanceMeters) },
              {
                label: 'Average Distance',
                value: formatDistance(
                  stats.totalActivities > 0 ? stats.totalDistanceMeters / stats.totalActivities : 0,
                ),
              },
              { label: 'Challenges Joined', value: formatNumber(stats.totalChallenges) },
            ]}
          />
        </Section>
        <Section icon={<ClubsIcon />} title="Clubs Joined">
          <Rows
            rows={[
              { label: 'Total Clubs', value: formatNumber(stats.clubs.total) },
              ...CLUB_ROLE_LIST.map((role) => ({
                label: `${CLUB_ROLES[role].label} Roles`,
                value: formatNumber(stats.clubs.byRole[role]),
              })),
              { label: 'Total Network Size', value: formatNumber(stats.clubs.networkSize) },
            ]}
          />
        </Section>
      </Box>
      {stats.activeChallenges.length > 0 && (
        <Section icon={<CalendarIcon />} title="Current Challenge Progress">
          <Box sx={{ p: 2 }}>
            <ChallengeProgressList challenges={stats.activeChallenges} />
          </Box>
        </Section>
      )}
    </Box>
  );
}
