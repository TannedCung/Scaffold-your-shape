'use client';

import Link from 'next/link';
import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import { paths } from '@/config/site';
import type { Challenge } from '@/features/challenges/model';
import { formatScore } from '@/features/points/components/format';
import { timeLabel } from '@/features/challenges/components/format';

/** Progress bars for the viewer's running challenges. */
export function ChallengeProgressList({ challenges }: { challenges: Challenge[] }) {
  if (challenges.length === 0) {
    return (
      <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', py: 2 }}>
        No active challenges
      </Typography>
    );
  }
  return (
    <Stack spacing={3}>
      {challenges.map((c) => {
        const percent = Math.round(c.progress?.percent ?? 0);
        return (
          <Box key={c.id}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, gap: 1 }}>
              <Typography
                component={Link}
                href={paths.challenge(c.id)}
                sx={{ fontWeight: 500, color: 'text.primary', textDecoration: 'none' }}
              >
                {c.title}
              </Typography>
              <Typography variant="body2" color="primary" sx={{ fontWeight: 700 }}>
                {percent}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={percent}
              sx={{ height: 8, borderRadius: 4, mb: 1 }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {formatScore(c.progress?.value ?? 0, c.unit)} / {formatScore(c.targetValue, c.unit)}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {timeLabel(c)}
              </Typography>
            </Box>
          </Box>
        );
      })}
    </Stack>
  );
}
