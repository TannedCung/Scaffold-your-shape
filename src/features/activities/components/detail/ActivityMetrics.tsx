'use client';

import type { ReactNode } from 'react';
import { Box, Card, CardContent, Grid, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  AccessTime as TimeIcon,
  Speed as SpeedIcon,
  Straighten as DistanceIcon,
  Terrain as TerrainIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { activityTypeDef } from '@/features/activities/vocabulary';
import type { Activity } from '@/features/activities/model';
import { formatDistance, formatDuration, formatNumber, formatSpeed } from '@/ui/format';

function MetricCard({
  icon,
  title,
  value,
  color,
}: {
  icon: ReactNode;
  title: string;
  value: string;
  color: string;
}) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2,
            bgcolor: color,
            color: 'common.white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 4px 12px ${alpha(color, 0.3)}`,
          }}
        >
          {icon}
        </Box>
        <Box>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            {title}
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 800, color }}>
            {value}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

/** Headline Strava metrics (duration, distance, speed, elevation); renders nothing without them. */
export function ActivityMetrics({ activity }: { activity: Activity }) {
  const { color } = activityTypeDef(activity.type);
  const metrics = [
    activity.elapsedTime && {
      icon: <TimeIcon />,
      title: 'Duration',
      value: formatDuration(activity.elapsedTime),
    },
    activity.distance && {
      icon: <DistanceIcon />,
      title: 'Distance',
      value: formatDistance(activity.distance),
    },
    activity.averageSpeed && {
      icon: <SpeedIcon />,
      title: 'Avg Speed',
      value: formatSpeed(activity.averageSpeed),
    },
    activity.totalElevationGain && {
      icon: <TerrainIcon />,
      title: 'Elevation',
      value: `${formatNumber(activity.totalElevationGain, 0)} m`,
    },
  ].filter((m) => !!m);
  if (metrics.length === 0) return null;

  return (
    <Box sx={{ mb: 4 }}>
      <Typography
        variant="h5"
        sx={{ fontWeight: 700, mb: 3, display: 'flex', alignItems: 'center', color }}
      >
        <TrendingUpIcon sx={{ mr: 1 }} />
        Performance Metrics
      </Typography>
      <Grid container spacing={3}>
        {metrics.map((m) => (
          <Grid key={m.title} size={{ xs: 12, sm: 6, md: 3 }}>
            <MetricCard {...m} color={color} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
