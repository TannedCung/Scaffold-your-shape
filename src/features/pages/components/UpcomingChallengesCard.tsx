'use client';

import Link from 'next/link';
import { Box, Button, Card, CardContent, Skeleton, Stack, Typography } from '@mui/material';
import { DataState } from '@/ui/DataState';
import { paths } from '@/config/site';
import { useChallenges } from '@/features/challenges/hooks';
import { ChallengeSummaryRow } from '@/features/challenges/components/ChallengeSummaryRow';

const SHOWN = 2;

/** The next challenges the viewer can join, soonest first. */
export function UpcomingChallengesCard() {
  const query = useChallenges({ scope: 'upcoming', limit: SHOWN });
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Upcoming Challenges
          </Typography>
          <Button component={Link} href={paths.challenges} size="small">
            View All
          </Button>
        </Box>
        <DataState
          query={query}
          loading={
            <Stack spacing={2}>
              <Skeleton variant="rectangular" height={80} sx={{ borderRadius: 2 }} />
              <Skeleton variant="rectangular" height={80} sx={{ borderRadius: 2 }} />
            </Stack>
          }
          isEmpty={(challenges) => challenges.length === 0}
          empty={
            <Box sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                No upcoming challenges
              </Typography>
              <Button component={Link} href={paths.challenges} size="small" variant="outlined">
                Browse Challenges
              </Button>
            </Box>
          }
        >
          {(challenges) => (
            <Stack spacing={2}>
              {challenges.map((c) => (
                <ChallengeSummaryRow key={c.id} challenge={c} />
              ))}
            </Stack>
          )}
        </DataState>
      </CardContent>
    </Card>
  );
}
