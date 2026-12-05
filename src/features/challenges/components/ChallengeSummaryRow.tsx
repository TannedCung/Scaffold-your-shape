import Link from 'next/link';
import { Box, Button, Typography } from '@mui/material';
import type { Challenge } from '@/features/challenges/model';
import { timeLabel } from '@/features/challenges/components/format';
import { paths } from '@/config/site';

/** Compact challenge row for dashboard cards: title, description, time label and a link. */
export function ChallengeSummaryRow({ challenge: c }: { challenge: Challenge }) {
  return (
    <Box sx={{ p: 2, bgcolor: 'brand.well', borderRadius: 2 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
        {c.title}
      </Typography>
      <Typography variant="body2" sx={{ mb: 1 }}>
        {c.description}
      </Typography>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {timeLabel(c)}
        </Typography>
        <Button component={Link} href={paths.challenge(c.id)} size="small" variant="outlined">
          View
        </Button>
      </Box>
    </Box>
  );
}
