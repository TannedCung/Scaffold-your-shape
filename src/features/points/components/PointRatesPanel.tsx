import type { ReactNode } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { BackButton } from '@/ui/BackButton';

/** Page frame for a club's or challenge's point-rate settings: back link, title, content. */
export function PointRatesPanel({
  backHref,
  backLabel,
  title,
  children,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <Box sx={{ maxWidth: 680, mx: 'auto', mt: 2 }}>
      <BackButton href={backHref} label={backLabel} sx={{ mb: 2 }} />
      <Paper sx={{ p: 3 }}>
        <Typography
          variant="h5"
          component="h1"
          sx={{ mb: 2, color: 'primary.main', fontWeight: 700 }}
        >
          {title}
        </Typography>
        {children}
      </Paper>
    </Box>
  );
}
