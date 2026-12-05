'use client';

import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import type { Theme } from '@mui/material/styles';

const CHART_HEIGHT = 350;

/** Axis and grid styling shared by the line and bar charts. */
export const chartSx = (theme: Theme) => ({
  '& .MuiChartsGrid-line': { stroke: theme.palette.divider, strokeDasharray: '2 4' },
  '& .MuiChartsAxis-line, & .MuiChartsAxis-tick': { stroke: theme.palette.divider },
});

interface ChartCardProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  /** Shown instead of the chart when there is nothing to plot. */
  isEmpty: boolean;
  children: ReactNode;
  footer?: ReactNode;
}

/** Header (icon, title, subtitle) + fixed-height plot area, or an empty message. */
export function ChartCard({ icon, title, subtitle, isEmpty, children, footer }: ChartCardProps) {
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </Box>
        <Box>
          <Typography variant="h5" component="h3" sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {subtitle}
          </Typography>
        </Box>
      </Box>
      {isEmpty ? (
        <Box
          sx={{
            height: CHART_HEIGHT,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography sx={{ color: 'text.secondary' }}>No activity data yet</Typography>
        </Box>
      ) : (
        <>
          <Box sx={{ width: '100%', height: CHART_HEIGHT }}>{children}</Box>
          {footer}
        </>
      )}
    </Box>
  );
}

/** Row of labelled summary numbers under a chart. */
export function ChartSummary({ items }: { items: { label: string; value: string }[] }) {
  return (
    <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 2 }}>
      {items.map((item) => (
        <Box key={item.label} sx={{ textAlign: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main' }}>
            {item.value}
          </Typography>
          <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
            {item.label}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
