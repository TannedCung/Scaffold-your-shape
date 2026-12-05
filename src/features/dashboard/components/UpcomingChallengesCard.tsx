'use client';

import Link from 'next/link';
import { Box, Button, Card, CardContent, Skeleton, Stack, Typography } from '@mui/material';
import { DataState } from '@/ui/DataState';
import { useChallenges } from '@/features/challenges/hooks';
import { timeLabel } from '@/features/challenges/components/format';

const SHOWN = 2;

/** The next challenges the viewer can join, soonest first (discover lists them by start date). */
export function UpcomingChallengesCard() {
  const query = useChallenges({ scope: 'discover' });
  const upcoming = query.data?.filter((c) => c.status === 'upcoming').slice(0, SHOWN);
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Upcoming Challenges
          </Typography>
          <Button component={Link} href="/challenges" size="small">
            View All
          </Button>
        </Box>
        <DataState
          query={{ ...query, data: upcoming }}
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
              <Button component={Link} href="/challenges" size="small" variant="outlined">
                Browse Challenges
              </Button>
            </Box>
          }
        >
          {(challenges) => (
            <Stack spacing={2}>
              {challenges.map((c) => (
                <Box key={c.id} sx={{ p: 2, bgcolor: 'brand.well', borderRadius: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                    {c.title}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    {c.description}
                  </Typography>
                  <Box
                    sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {timeLabel(c)}
                    </Typography>
                    <Button
                      component={Link}
                      href={`/challenges/${c.id}`}
                      size="small"
                      variant="outlined"
                    >
                      View
                    </Button>
                  </Box>
                </Box>
              ))}
            </Stack>
          )}
        </DataState>
      </CardContent>
    </Card>
  );
}
