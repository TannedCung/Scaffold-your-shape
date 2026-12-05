'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Box, FormControl, InputLabel, MenuItem, Select, Typography } from '@mui/material';
import { DataState } from '@/ui/DataState';
import {
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LIST,
  ANY_ACTIVITY_TYPE,
} from '@/features/activities/vocabulary';
import { Leaderboard } from '@/features/points/components/Leaderboard';
import { useClubLeaderboard } from '@/features/clubs/hooks';

const OPTIONS = [
  { value: ANY_ACTIVITY_TYPE, label: 'Power Rankings' },
  ...ACTIVITY_TYPE_LIST.map((type) => ({ value: type, label: ACTIVITY_TYPES[type].label })),
];

/** Members ranked by points under the club's rates, overall or for one activity type. */
export function ClubLeaderboard({ clubId }: { clubId: string }) {
  const { data: session } = useSession();
  const [activityType, setActivityType] = useState<string>(ANY_ACTIVITY_TYPE);
  const leaderboard = useClubLeaderboard(clubId, activityType);
  const label = OPTIONS.find((o) => o.value === activityType)?.label;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
          {label} Leaderboard
        </Typography>
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Activity Type</InputLabel>
          <Select
            value={activityType}
            label="Activity Type"
            onChange={(e) => setActivityType(e.target.value)}
          >
            {OPTIONS.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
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
