'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Box, Button, Card, CardContent, Divider, Tab, Tabs, Typography } from '@mui/material';
import {
  Add as AddIcon,
  FitnessCenter as WorkoutIcon,
  Groups as ClubsIcon,
  Timeline as StatsIcon,
} from '@mui/icons-material';
import { DataState } from '@/ui/DataState';
import { paths } from '@/config/site';
import { useCurrentProfile } from '@/features/profile/hooks';
import { useProfileStats } from '@/features/stats/hooks';
import { useClubs } from '@/features/clubs/hooks';
import { ClubGrid } from '@/features/clubs/components/ClubGrid';
import { ProfileStatCards } from '@/features/stats/components/ProfileStatCards';
import { StatCardGridSkeleton } from '@/features/stats/components/StatCardGrid';
import { ChallengeProgressList } from '@/features/challenges/components/ChallengeProgressList';
import { StatsTabs } from '@/features/stats/components/StatsTabs';
import { RecentActivitiesCard } from '@/features/pages/components/RecentActivitiesCard';
import { ProfileHeader } from '@/features/profile/components/ProfileHeader';
import { StravaConnectPanel } from '@/features/strava/components/StravaConnectPanel';

function CurrentChallengesCard() {
  const query = useProfileStats();
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
          Current Challenges
        </Typography>
        <DataState query={{ ...query, data: query.data?.activeChallenges }}>
          {(challenges) => <ChallengeProgressList challenges={challenges} />}
        </DataState>
        <Button
          component={Link}
          href={paths.challenges}
          variant="outlined"
          fullWidth
          sx={{ mt: 2 }}
        >
          View All Challenges
        </Button>
      </CardContent>
    </Card>
  );
}

function ClubsTab() {
  const clubs = useClubs('mine');
  return (
    <DataState
      query={clubs}
      isEmpty={(items) => items.length === 0}
      empty={
        <Card sx={{ textAlign: 'center', py: 6 }}>
          <CardContent>
            <ClubsIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No Clubs Joined Yet
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
              Join clubs to connect with other fitness enthusiasts and take part in group
              challenges.
            </Typography>
            <Button component={Link} href={paths.clubs} variant="contained" startIcon={<AddIcon />}>
              Browse Clubs
            </Button>
          </CardContent>
        </Card>
      }
    >
      {(items) => <ClubGrid clubs={items} />}
    </DataState>
  );
}

function StatsTab() {
  const query = useProfileStats();
  return <DataState query={query}>{(stats) => <StatsTabs stats={stats} />}</DataState>;
}

const TABS = [
  {
    label: 'Activities',
    icon: <WorkoutIcon />,
    content: (
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 4 }}>
        <RecentActivitiesCard limit={10} />
        <Box>
          <CurrentChallengesCard />
        </Box>
      </Box>
    ),
  },
  { label: 'Clubs', icon: <ClubsIcon />, content: <ClubsTab /> },
  { label: 'Stats', icon: <StatsIcon />, content: <StatsTab /> },
];

export function ProfilePageView() {
  const profile = useCurrentProfile();
  const stats = useProfileStats();
  const [tab, setTab] = useState(0);
  return (
    <DataState query={profile}>
      {(p) => (
        <>
          <Card sx={{ mb: 4, overflow: 'visible' }}>
            <ProfileHeader profile={p} connections={<StravaConnectPanel />} />
            <Box sx={{ px: 3, pb: 3 }}>
              <DataState query={stats} loading={<StatCardGridSkeleton />}>
                {(s) => <ProfileStatCards stats={s} />}
              </DataState>
            </Box>
            <Box sx={{ px: 3 }}>
              <Tabs value={tab} onChange={(_, value: number) => setTab(value)}>
                {TABS.map((t) => (
                  <Tab key={t.label} icon={t.icon} label={t.label} />
                ))}
              </Tabs>
            </Box>
            <Divider />
          </Card>
          {TABS[tab].content}
        </>
      )}
    </DataState>
  );
}
