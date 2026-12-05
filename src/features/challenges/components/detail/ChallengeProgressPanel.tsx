'use client';

import { Box, Chip, LinearProgress, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { EmojiEvents as TrophyIcon } from '@mui/icons-material';
import type { Challenge, ChallengeProgress } from '@/features/challenges/model';
import { formatAmount } from '@/features/challenges/components/format';

/** The viewer's progress inside the hero. */
export function ChallengeProgressPanel({
  challenge,
  progress,
}: {
  challenge: Challenge;
  progress: ChallengeProgress;
}) {
  return (
    <Box
      sx={(t) => ({
        bgcolor: alpha(t.palette.common.white, 0.12),
        borderRadius: 2,
        p: 2,
        backdropFilter: 'blur(10px)',
      })}
    >
      <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 1 }}>
        Your progress: {formatAmount(progress.value, challenge.unit)} /{' '}
        {formatAmount(challenge.targetValue, challenge.unit)}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={progress.percent}
        sx={(t) => ({
          height: 12,
          borderRadius: 6,
          bgcolor: alpha(t.palette.common.white, 0.2),
          '& .MuiLinearProgress-bar': { bgcolor: 'common.white' },
        })}
      />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
        <Typography variant="body2">{Math.round(progress.percent)}% complete</Typography>
        {progress.completed && (
          <Chip
            icon={<TrophyIcon />}
            label="Completed!"
            size="small"
            sx={{ bgcolor: 'brand.leaf', color: 'brand.forest', fontWeight: 'bold' }}
          />
        )}
      </Box>
    </Box>
  );
}
