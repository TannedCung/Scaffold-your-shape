'use client';

import type { ReactNode } from 'react';
import { Avatar, Box, Button, Card, CardContent, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  AccessTime as TimeIcon,
  ElectricBolt as PowerIcon,
  FlashOn as FlashIcon,
  Numbers as CadenceIcon,
  OpenInNew as OpenInNewIcon,
  Place as PlaceIcon,
  Speed as SpeedIcon,
  Thermostat as TempIcon,
} from '@mui/icons-material';
import { STRAVA_ORANGE } from '@/constants/colors';
import { activityTypeDef } from '@/features/activities/vocabulary';
import type { Activity } from '@/features/activities/model';
import { formatDuration, formatNumber, formatSpeed } from '@/ui/format';

function Stat({
  icon,
  label,
  value,
  color,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Avatar sx={{ bgcolor: alpha(color, 0.12), color, width: 40, height: 40 }}>{icon}</Avatar>
      <Box>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography sx={{ fontWeight: 600 }}>{value}</Typography>
      </Box>
    </Box>
  );
}

/** Secondary details (location, moving time, power, ...) and the link to the source activity. */
export function ActivityStats({ activity }: { activity: Activity }) {
  const { color } = activityTypeDef(activity.type);
  const stats = [
    activity.location && { icon: <PlaceIcon />, label: 'Location', value: activity.location },
    activity.movingTime && {
      icon: <TimeIcon />,
      label: 'Moving Time',
      value: formatDuration(activity.movingTime),
    },
    activity.maxSpeed && {
      icon: <SpeedIcon />,
      label: 'Max Speed',
      value: formatSpeed(activity.maxSpeed),
    },
    activity.averageCadence && {
      icon: <CadenceIcon />,
      label: 'Avg Cadence',
      value: `${formatNumber(activity.averageCadence, 1)} rpm`,
    },
    activity.averageWatts && {
      icon: <PowerIcon />,
      label: 'Avg Power',
      value: `${formatNumber(activity.averageWatts, 1)} W`,
    },
    activity.averageTemp != null && {
      icon: <TempIcon />,
      label: 'Temperature',
      value: `${formatNumber(activity.averageTemp, 1)}°C`,
    },
  ].filter((s) => !!s);

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 3 }}>
        <Typography
          variant="h6"
          sx={{ mb: 3, fontWeight: 700, display: 'flex', alignItems: 'center', color }}
        >
          <FlashIcon sx={{ mr: 1 }} />
          Activity Details
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {stats.length === 0 && (
            <Typography sx={{ color: 'text.secondary' }}>
              No additional details recorded.
            </Typography>
          )}
          {stats.map((s) => (
            <Stat key={s.label} {...s} color={color} />
          ))}
          {activity.url && (
            <Button
              href={activity.url}
              target="_blank"
              rel="noopener noreferrer"
              fullWidth
              variant="outlined"
              startIcon={<OpenInNewIcon />}
              sx={{
                mt: 1,
                color: STRAVA_ORANGE,
                borderColor: STRAVA_ORANGE,
                textTransform: 'none',
              }}
            >
              View on {activity.source ?? 'source'}
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
