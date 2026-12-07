import type { ReactNode } from 'react';
import { Box, Card, CardContent, Grid, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Notes as NotesIcon, Place as PlaceIcon } from '@mui/icons-material';
import { RouteMapClient } from '@/ui/RouteMapClient';
import { activityTypeDef } from '@/features/activities/vocabulary';
import type { ActivityDetail } from '@/features/activities/model';
import { ActivityHero } from '@/features/activities/components/detail/ActivityHero';
import { ActivityMetrics } from '@/features/activities/components/detail/ActivityMetrics';
import { ActivityStats } from '@/features/activities/components/detail/ActivityStats';
import { ActivitySegments } from '@/features/activities/components/detail/ActivitySegments';

/** `heroChips` are extra chips for the banner, composed by the page (e.g. points). */
export function ActivityDetailView({
  activity,
  heroChips,
}: {
  activity: ActivityDetail;
  heroChips?: ReactNode;
}) {
  const { color } = activityTypeDef(activity.type);

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', mt: 4, px: { xs: 1, sm: 0 } }}>
      <ActivityHero activity={activity} chips={heroChips} />
      <ActivityMetrics activity={activity} />
      <Grid container spacing={4}>
        {activity.mapPolyline && (
          <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ overflow: 'hidden' }}>
              <Typography
                variant="h6"
                sx={{ p: 3, pb: 2, fontWeight: 700, display: 'flex', alignItems: 'center', color }}
              >
                <PlaceIcon sx={{ mr: 1 }} />
                Activity Route
              </Typography>
              <Box sx={{ height: 400 }}>
                <RouteMapClient
                  polyline={activity.mapPolyline}
                  startPosition={activity.startLatlng}
                  endPosition={activity.endLatlng}
                />
              </Box>
            </Card>
          </Grid>
        )}
        <Grid size={{ xs: 12, md: activity.mapPolyline ? 4 : 12 }}>
          <ActivityStats activity={activity} />
        </Grid>
      </Grid>
      {activity.notes && <TextCard title="Notes" text={activity.notes} color={color} />}
      {activity.description && (
        <TextCard title="Strava description" text={activity.description} color={color} />
      )}
      <ActivitySegments activity={activity} />
    </Box>
  );
}

function TextCard({ title, text, color }: { title: string; text: string; color: string }) {
  return (
    <Card sx={{ mt: 4 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography
          variant="h6"
          sx={{ mb: 2, fontWeight: 700, display: 'flex', alignItems: 'center', color }}
        >
          <NotesIcon sx={{ mr: 1 }} />
          {title}
        </Typography>
        <Box sx={{ p: 3, borderRadius: 2, bgcolor: alpha(color, 0.05) }}>
          <Typography sx={{ whiteSpace: 'pre-line', lineHeight: 1.6 }}>{text}</Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
