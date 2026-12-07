'use client';

import type { ReactNode } from 'react';
import { Card, CardContent, Container, Grid, Stack, Typography } from '@mui/material';
import { DirectionsRun as ActivityIcon, EmojiEvents as TrophyIcon } from '@mui/icons-material';
import { DataState } from '@/ui/DataState';
import { useChallenge } from '@/features/challenges/hooks';
import { ChallengeHero } from '@/features/challenges/components/detail/ChallengeHero';
import { ChallengeAbout } from '@/features/challenges/components/detail/ChallengeAbout';
import { ChallengeLeaderboard } from '@/features/challenges/components/detail/ChallengeLeaderboard';
import { ChallengeActivityFeed } from '@/features/challenges/components/detail/ChallengeActivityFeed';

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', mb: 2, color: 'primary.main' }}
        >
          {icon}
          <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
            {title}
          </Typography>
        </Stack>
        {children}
      </CardContent>
    </Card>
  );
}

/** Challenge page: hero with the viewer's progress and actions, leaderboard, feed and details. */
export function ChallengeDetailView({ challengeId }: { challengeId: string }) {
  const challenge = useChallenge(challengeId);
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <DataState query={challenge}>
        {(c) => (
          <>
            <ChallengeHero challenge={c} />
            <Grid container spacing={4}>
              <Grid size={{ xs: 12, lg: 8 }}>
                <Stack spacing={4}>
                  <Section title="Leaderboard" icon={<TrophyIcon />}>
                    <ChallengeLeaderboard challenge={c} />
                  </Section>
                  <Section title="Recent activity" icon={<ActivityIcon />}>
                    <ChallengeActivityFeed challengeId={c.id} />
                  </Section>
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, lg: 4 }}>
                <ChallengeAbout challenge={c} />
              </Grid>
            </Grid>
          </>
        )}
      </DataState>
    </Container>
  );
}
