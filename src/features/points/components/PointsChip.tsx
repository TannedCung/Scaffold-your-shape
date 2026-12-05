'use client';

import { Chip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { EmojiEvents as TrophyIcon } from '@mui/icons-material';
import { POINTS_UNIT } from '@/features/points/scoring';
import { formatScore } from '@/features/points/components/format';

/** Points badge for a banner on a coloured background; renders nothing for 0 points. */
export function PointsChip({ points }: { points: number }) {
  if (points <= 0) return null;
  return (
    <Chip
      icon={<TrophyIcon sx={{ '&&': { color: 'common.white' } }} />}
      label={formatScore(points, POINTS_UNIT)}
      sx={(t) => ({
        bgcolor: 'warning.main',
        color: 'common.white',
        border: `1px solid ${alpha(t.palette.common.white, 0.3)}`,
        fontWeight: 700,
      })}
    />
  );
}
