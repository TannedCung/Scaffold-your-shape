'use client';

import {
  DirectionsRun as RunIcon,
  EmojiEvents as ChallengesIcon,
  FitnessCenter as FitnessCenterIcon,
  Groups as ClubsIcon,
} from '@mui/icons-material';
import { formatDistance, formatNumber } from '@/ui/format';
import type { ProfileStats } from '@/features/stats/model';
import { StatCardGrid } from '@/features/stats/components/StatCardGrid';

/** All-time headline numbers on the profile. */
export function ProfileStatCards({ stats }: { stats: ProfileStats }) {
  return (
    <StatCardGrid
      cards={[
        {
          title: 'Activities',
          value: formatNumber(stats.totalActivities),
          subtitle: 'All time',
          icon: <FitnessCenterIcon />,
          tone: 'forest',
        },
        {
          title: 'Distance',
          value: formatDistance(stats.totalDistanceKm * 1000),
          subtitle: 'All time',
          icon: <RunIcon />,
          tone: 'mint',
        },
        {
          title: 'Challenges',
          value: formatNumber(stats.totalChallenges),
          subtitle: 'Joined',
          icon: <ChallengesIcon />,
          tone: 'leaf',
        },
        {
          title: 'Clubs',
          value: formatNumber(stats.clubs.total),
          subtitle: 'Member of',
          icon: <ClubsIcon />,
          tone: 'pine',
        },
      ]}
    />
  );
}
