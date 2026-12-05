'use client';

import { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { ExpandMore as ExpandMoreIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import { DataState } from '@/ui/DataState';
import type { ActivityType } from '@/features/activities/vocabulary';
import { ActivityTypeTabs } from '@/features/activities/components/ActivityTypeSelect';
import { ActivityList } from '@/features/activities/components/ActivityList';
import { useClubActivityFeed } from '@/features/clubs/hooks';

/** Members' activities with a type filter and "load more". */
export function ClubActivityFeed({ clubId }: { clubId: string }) {
  const [type, setType] = useState<ActivityType | null>(null);
  const feed = useClubActivityFeed(clubId, type);
  const total = feed.data?.pages[0]?.total ?? 0;
  const items = { ...feed, data: feed.data?.pages.flatMap((p) => p.items) };

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 3,
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.main', mb: 0.5 }}>
            Member Activities
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Recent activities from all club members
          </Typography>
        </Box>
        <Tooltip title="Refresh Activities">
          <IconButton
            onClick={() => feed.refetch()}
            disabled={feed.isFetching}
            sx={(t) => ({ color: 'primary.main', bgcolor: alpha(t.palette.primary.main, 0.08) })}
          >
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Paper sx={{ mb: 4 }}>
        <ActivityTypeTabs value={type} onChange={setType} allLabel="All Activities" />
      </Paper>

      <DataState query={items}>
        {(activities) => (
          <>
            <ActivityList
              activities={activities}
              showSocial
              showAuthor
              emptyMessage="No activities yet"
            />
            {feed.hasNextPage && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Button
                  variant="outlined"
                  onClick={() => feed.fetchNextPage()}
                  disabled={feed.isFetchingNextPage}
                  startIcon={
                    feed.isFetchingNextPage ? <CircularProgress size={20} /> : <ExpandMoreIcon />
                  }
                  sx={{ px: 4, py: 1.5, fontWeight: 600 }}
                >
                  {feed.isFetchingNextPage
                    ? 'Loading...'
                    : `Load More (${total - activities.length} remaining)`}
                </Button>
              </Box>
            )}
            {activities.length > 0 && (
              <Typography
                sx={{ mt: 3, textAlign: 'center', color: 'text.secondary' }}
                variant="body2"
              >
                Showing {activities.length} of {total} activities
              </Typography>
            )}
          </>
        )}
      </DataState>
    </Box>
  );
}
