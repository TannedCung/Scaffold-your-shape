'use client';

import { useRouter } from 'next/navigation';
import { Avatar, Box, Chip, IconButton, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import { ArrowBack as BackIcon, EmojiEvents as TrophyIcon } from '@mui/icons-material';
import { STRAVA_ORANGE } from '@/constants/colors';
import { activityTypeDef } from '@/features/activities/vocabulary';
import type { ActivityDetail } from '@/features/activities/model';
import { ActivityIcon, activityImage } from '@/features/activities/components/ActivityIcon';
import { formatDate, formatNumber, formatPoints } from '@/ui/format';
import { unitLabel } from '@/lib/units';

const glass = (t: Theme) => ({
  bgcolor: alpha(t.palette.common.white, 0.18),
  color: 'common.white',
  border: `1px solid ${alpha(t.palette.common.white, 0.3)}`,
  backdropFilter: 'blur(10px)',
  fontWeight: 700,
});

/** Colour banner with the activity's icon, name, type, source, points and primary value. */
export function ActivityHero({ activity }: { activity: ActivityDetail }) {
  const router = useRouter();
  const { label, color } = activityTypeDef(activity.type);
  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: { xs: 280, md: 320 },
        borderRadius: 4,
        overflow: 'hidden',
        mb: 4,
        p: 3,
        backgroundImage: `linear-gradient(45deg, ${alpha(color, 0.9)}, ${alpha(color, 0.6)}), url(${activityImage(activity.type)})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'common.white',
        textAlign: 'center',
      }}
    >
      <IconButton
        onClick={() => router.back()}
        aria-label="back"
        sx={(t) => ({ ...glass(t), position: 'absolute', top: 16, left: 16 })}
      >
        <BackIcon />
      </IconButton>
      <Box>
        <Avatar sx={(t) => ({ ...glass(t), width: 80, height: 80, mx: 'auto', mb: 2 })}>
          <ActivityIcon type={activity.type} sx={{ fontSize: 40 }} />
        </Avatar>
        <Typography variant="h3" sx={{ fontWeight: 900, mb: 1, lineHeight: 1.2 }}>
          {activity.name}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap', mb: 2 }}>
          <Chip label={label} sx={glass} />
          {activity.source && (
            <Chip
              label={activity.source}
              sx={(t) => ({
                ...glass(t),
                ...(activity.stravaId ? { bgcolor: STRAVA_ORANGE } : {}),
              })}
            />
          )}
          {activity.points > 0 && (
            <Chip
              icon={<TrophyIcon sx={{ '&&': { color: 'common.white' } }} />}
              label={`${formatPoints(activity.points)} pts`}
              sx={(t) => ({ ...glass(t), bgcolor: 'warning.main' })}
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 1 }}>
          <Typography variant="h1" sx={{ fontWeight: 900, lineHeight: 1 }}>
            {formatNumber(activity.value)}
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 600, opacity: 0.9 }}>
            {unitLabel(activity.unit)}
          </Typography>
        </Box>
        <Typography sx={{ mt: 1, opacity: 0.9, fontWeight: 500 }}>
          {formatDate(activity.date, {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </Typography>
      </Box>
    </Box>
  );
}
