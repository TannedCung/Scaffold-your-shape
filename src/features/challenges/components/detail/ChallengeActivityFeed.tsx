'use client';

import { Box, Button, Typography } from '@mui/material';
import { DataState } from '@/ui/DataState';
import { ActivityList } from '@/features/activities/components/ActivityList';
import { useChallengeActivities } from '@/features/challenges/hooks';

/** Participants' activities that fall in the challenge window and type. */
export function ChallengeActivityFeed({ challengeId }: { challengeId: string }) {
  const feed = useChallengeActivities(challengeId);
  const items = { ...feed, data: feed.data?.pages.flatMap((p) => p.items) };
  return (
    <DataState
      query={items}
      isEmpty={(activities) => activities.length === 0}
      empty={
        <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>
          No activities in this challenge yet.
        </Typography>
      }
    >
      {(activities) => (
        <>
          <ActivityList activities={activities} showAuthor />
          {feed.hasNextPage && (
            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Button onClick={() => feed.fetchNextPage()} disabled={feed.isFetchingNextPage}>
                {feed.isFetchingNextPage ? 'Loading...' : 'Load more'}
              </Button>
            </Box>
          )}
        </>
      )}
    </DataState>
  );
}
