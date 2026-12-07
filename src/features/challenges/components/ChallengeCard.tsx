'use client';

import { useRouter } from 'next/navigation';
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { DateRange as DateRangeIcon, People as PeopleIcon } from '@mui/icons-material';
import { ActivityTypeChip } from '@/features/activities/components/ActivityTypeChip';
import { CHALLENGE_STATUS_LABELS, type Challenge } from '@/features/challenges/model';
import { formatScore } from '@/features/points/components/format';
import { formatWindow, timeLabel } from '@/features/challenges/components/format';
import { paths } from '@/config/site';

const FALLBACK_IMAGE = '/images/fitness.jpg';

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const router = useRouter();
  const { progress } = challenge;
  const open = () => router.push(paths.challenge(challenge.id));

  return (
    <Card sx={{ height: '100%', borderRadius: 2 }}>
      <CardActionArea
        onClick={open}
        sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
      >
        <Box sx={{ position: 'relative' }}>
          <CardMedia
            component="img"
            height={160}
            image={challenge.imageUrl ?? FALLBACK_IMAGE}
            alt={challenge.title}
          />
          <Chip
            size="small"
            label={timeLabel(challenge)}
            color={CHALLENGE_STATUS_LABELS[challenge.status].color}
            sx={{ position: 'absolute', top: 12, right: 12, fontWeight: 600 }}
          />
          <Stack
            direction="row"
            spacing={0.5}
            sx={(t) => ({
              position: 'absolute',
              bottom: 12,
              left: 12,
              alignItems: 'center',
              px: 1,
              py: 0.5,
              borderRadius: 4,
              bgcolor: alpha(t.palette.common.black, 0.6),
              color: 'common.white',
            })}
          >
            <PeopleIcon fontSize="small" />
            <Typography variant="caption" sx={{ fontWeight: 600 }}>
              {challenge.participantCount}
              {challenge.maxParticipants !== null && ` / ${challenge.maxParticipants}`} joined
            </Typography>
          </Stack>
        </Box>

        <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }} noWrap>
            {challenge.title}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {challenge.description}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'text.secondary' }}>
            <DateRangeIcon fontSize="small" />
            <Typography variant="body2">{formatWindow(challenge)}</Typography>
          </Stack>
          {challenge.activityType && (
            <Box>
              <ActivityTypeChip type={challenge.activityType} />
            </Box>
          )}

          <Box sx={{ mt: 'auto' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {progress ? 'Your progress' : 'Goal'}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {progress
                  ? `${formatScore(progress.value, challenge.unit)} / ${formatScore(challenge.targetValue, challenge.unit)}`
                  : formatScore(challenge.targetValue, challenge.unit)}
              </Typography>
            </Box>
            {progress && (
              <LinearProgress
                variant="determinate"
                value={progress.percent}
                color={progress.completed ? 'success' : 'primary'}
                sx={{ height: 8, borderRadius: 4 }}
              />
            )}
          </Box>
          <Button component="span" variant={progress ? 'outlined' : 'contained'} fullWidth>
            View Challenge
          </Button>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
