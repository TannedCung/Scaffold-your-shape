'use client';

import { Box } from '@mui/material';
import { DashboardStatCards } from '@/features/stats/components/DashboardStatCards';
import { RecentActivitiesCard } from '@/features/dashboard/components/RecentActivitiesCard';
import { UpcomingChallengesCard } from '@/features/dashboard/components/UpcomingChallengesCard';

/** Dashboard body: headline stats, recent activities and upcoming challenges. */
export function DashboardView() {
  return (
    <Box sx={{ display: 'grid', gap: 3 }}>
      <DashboardStatCards />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        <RecentActivitiesCard />
        <UpcomingChallengesCard />
      </Box>
    </Box>
  );
}
