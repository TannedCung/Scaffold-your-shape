'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Box, Button, Card, CardContent, CardHeader } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { DataState } from '@/ui/DataState';
import { paths } from '@/config/site';
import { useActivities } from '@/features/activities/hooks';
import { ActivityList } from '@/features/activities/components/ActivityList';
import { CreateActivityDialog } from '@/features/activities/components/ActivityFormDialog';

/** The viewer's latest activities with a "log activity" shortcut. */
export function RecentActivitiesCard({ limit = 5 }: { limit?: number }) {
  const [creating, setCreating] = useState(false);
  const query = useActivities({ limit });
  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader
        title="Recent Activities"
        slotProps={{ title: { variant: 'h6', fontWeight: 600 } }}
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => setCreating(true)}
            >
              Log
            </Button>
            <Button component={Link} href={paths.activities} size="small">
              View All
            </Button>
          </Box>
        }
      />
      <CardContent>
        <DataState query={{ ...query, data: query.data?.items }}>
          {(activities) => <ActivityList activities={activities} showSocial />}
        </DataState>
      </CardContent>
      <CreateActivityDialog open={creating} onClose={() => setCreating(false)} />
    </Card>
  );
}
