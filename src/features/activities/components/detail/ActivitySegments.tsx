'use client';

import { Box, Card, CardContent, Grid, Paper, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { EmojiEvents as TrophyIcon } from '@mui/icons-material';
import { activityTypeDef } from '@/features/activities/vocabulary';
import type { ActivityDetail } from '@/features/activities/model';
import { formatDistance, formatDuration, formatNumber } from '@/ui/format';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {value}
      </Typography>
    </Box>
  );
}

/** Strava segment efforts; renders nothing when there are none. */
export function ActivitySegments({ activity }: { activity: ActivityDetail }) {
  const { color } = activityTypeDef(activity.type);
  if (activity.segments.length === 0) return null;
  return (
    <Card sx={{ mt: 4 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography
          variant="h6"
          sx={{ mb: 3, fontWeight: 700, display: 'flex', alignItems: 'center', color }}
        >
          <TrophyIcon sx={{ mr: 1 }} />
          Segment Efforts
        </Typography>
        <Grid container spacing={2}>
          {activity.segments.map((s) => (
            <Grid key={s.id} size={{ xs: 12, md: 6 }}>
              <Paper elevation={0} sx={{ p: 2.5, bgcolor: alpha(color, 0.06), borderRadius: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1, color }}>
                  {s.name}
                </Typography>
                {s.distance != null && <Row label="Distance" value={formatDistance(s.distance)} />}
                {s.elapsedTime != null && (
                  <Row label="Time" value={formatDuration(s.elapsedTime)} />
                )}
                {s.averageWatts != null && (
                  <Row label="Avg Power" value={`${formatNumber(s.averageWatts, 0)} W`} />
                )}
              </Paper>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
}
