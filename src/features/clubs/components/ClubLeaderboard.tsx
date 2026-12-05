'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Box, Typography } from '@mui/material';
import { DataState } from '@/ui/DataState';
import { ACTIVITY_TYPES, type ActivityType } from '@/features/activities/vocabulary';
import { ActivityTypeSelect } from '@/features/activities/components/ActivityTypeSelect';
import { Leaderboard } from '@/features/points/components/Leaderboard';
import { useClubLeaderboard } from '@/features/clubs/hooks';

const OVERALL_LABEL = 'Power Rankings';

/** Members ranked by points under the club's rates, overall or for one activity type. */
export function ClubLeaderboard({ clubId }: { clubId: string }) {
  const { data: session } = useSession();
  const [activityType, setActivityType] = useState<ActivityType | null>(null);
  const leaderboard = useClubLeaderboard(clubId, activityType);
  const label = activityType ? ACTIVITY_TYPES[activityType].label : OVERALL_LABEL;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
          {label} Leaderboard
        </Typography>
        <ActivityTypeSelect
          size="small"
          label="Activity Type"
          value={activityType}
          onChange={setActivityType}
          allLabel={OVERALL_LABEL}
          sx={{ minWidth: 160 }}
        />
      </Box>
      <DataState query={leaderboard}>
        {(entries) => (
          <Leaderboard
            entries={entries}
            currentUserId={session?.user?.id}
            emptyMessage="No activities yet"
          />
        )}
      </DataState>
    </Box>
  );
}
