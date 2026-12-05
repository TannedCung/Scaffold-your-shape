'use client';

import {
  DirectionsRun as RunIcon,
  EmojiEvents as ChallengesIcon,
  FitnessCenter as FitnessCenterIcon,
  Timeline as TimelineIcon,
} from '@mui/icons-material';
import { formatDistance, formatNumber } from '@/ui/format';
import { DataState } from '@/ui/DataState';
import { STATS_WINDOWS } from '@/features/stats/model';
import { useDashboardStats } from '@/features/stats/hooks';
import { StatCardGrid, StatCardGridSkeleton } from '@/features/stats/components/StatCardGrid';

const WINDOW_LABEL = `Last ${STATS_WINDOWS.dashboardDays} days`;

export function DashboardStatCards() {
  const query = useDashboardStats();
  return (
    <DataState query={query} loading={<StatCardGridSkeleton />}>
      {(stats) => (
        <StatCardGrid
          cards={[
            {
              title: 'Activities',
              value: formatNumber(stats.activities),
              subtitle: WINDOW_LABEL,
              icon: <FitnessCenterIcon />,
              tone: 'forest',
            },
            {
              title: 'Distance',
              value: formatDistance(stats.distanceKm * 1000),
              subtitle: WINDOW_LABEL,
              icon: <RunIcon />,
              tone: 'mint',
            },
            {
              title: 'Active Days',
              value: formatNumber(stats.activeDays),
              subtitle: WINDOW_LABEL,
              icon: <TimelineIcon />,
              tone: 'leaf',
            },
            {
              title: 'Challenges',
              value: formatNumber(stats.challengesInProgress),
              subtitle: 'In progress',
              icon: <ChallengesIcon />,
              tone: 'pine',
            },
          ]}
        />
      )}
    </DataState>
  );
}
