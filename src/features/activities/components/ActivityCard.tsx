'use client';

import type { ReactNode } from 'react';
import { Avatar, Box, Card, CardContent, Chip, Paper, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  AccessTime as TimeIcon,
  Place as PlaceIcon,
  Speed as SpeedIcon,
  Straighten as DistanceIcon,
} from '@mui/icons-material';
import { activityTypeDef } from '@/features/activities/vocabulary';
import type { Activity } from '@/features/activities/model';
import { ActivityIcon } from '@/features/activities/components/ActivityIcon';
import { ActivityTypeChip } from '@/features/activities/components/ActivityTypeChip';
import {
  formatDistance,
  formatDuration,
  formatQuantity,
  formatRelative,
  formatSpeed,
} from '@/ui/format';

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 110 }}>
      <Avatar sx={{ bgcolor: 'brand.tint', color: 'primary.main', width: 32, height: 32 }}>
        {icon}
      </Avatar>
      <Box>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          {value}
        </Typography>
      </Box>
    </Box>
  );
}

/** Summary of an activity shown above its comments: author, type, value, metrics, location, notes. */
export function ActivityCard({ activity }: { activity: Activity }) {
  const { color } = activityTypeDef(activity.type);
  const metrics = [
    activity.elapsedTime && {
      icon: <TimeIcon fontSize="small" />,
      label: 'Duration',
      value: formatDuration(activity.elapsedTime),
    },
    activity.distance && {
      icon: <DistanceIcon fontSize="small" />,
      label: 'Distance',
      value: formatDistance(activity.distance),
    },
    activity.averageSpeed && {
      icon: <SpeedIcon fontSize="small" />,
      label: 'Avg speed',
      value: formatSpeed(activity.averageSpeed),
    },
  ].filter((m) => !!m);

  return (
    <Card sx={{ mb: 1 }}>
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar
            src={activity.author.avatarUrl ?? undefined}
            sx={{ width: 40, height: 40, border: 3, borderColor: color }}
          >
            {activity.author.name[0]}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }} noWrap>
              {activity.author.name}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {formatRelative(activity.date)}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
              <ActivityTypeChip type={activity.type} />
              <Chip
                size="small"
                label={formatQuantity(activity.value, activity.unit)}
                sx={{ bgcolor: 'brand.tint', color: 'primary.main', fontWeight: 700 }}
              />
            </Box>
          </Box>
          <Avatar variant="rounded" sx={{ bgcolor: color, width: 44, height: 44 }}>
            <ActivityIcon type={activity.type} sx={{ color: 'common.white' }} />
          </Avatar>
        </Box>

        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color }}>
          {activity.name}
        </Typography>

        {metrics.length > 0 && (
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 2,
              mb: 2,
              p: 1.5,
              borderRadius: 2,
              bgcolor: alpha(color, 0.06),
            }}
          >
            {metrics.map((m) => (
              <Metric key={m.label} {...m} />
            ))}
          </Box>
        )}

        {activity.location && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <PlaceIcon sx={{ color: 'primary.main' }} fontSize="small" />
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {activity.location}
            </Typography>
          </Box>
        )}

        {activity.notes && (
          <Paper elevation={0} sx={{ p: 2, bgcolor: alpha(color, 0.06), borderRadius: 2 }}>
            <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
              &ldquo;{activity.notes}&rdquo;
            </Typography>
          </Paper>
        )}
      </CardContent>
    </Card>
  );
}
