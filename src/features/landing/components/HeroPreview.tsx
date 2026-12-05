import type { ReactNode } from 'react';
import { Box, Card, CardContent, Chip, LinearProgress, Typography } from '@mui/material';
import {
  AccessibilityNew as AnatomyIcon,
  DirectionsRun as RunIcon,
  EmojiEvents as ChallengeIcon,
  Timeline as StreakIcon,
} from '@mui/icons-material';
import { LinkButton } from '@/ui/LinkButton';
import { site } from '@/config/site';
import { iconBadgeSx, overlay } from '@/features/landing/styles';

/** Sample numbers that illustrate the dashboard; not live data. */
const SAMPLE_CHALLENGE = {
  title: '50K Pine Trail Challenge',
  rank: 2,
  of: 28,
  done: 38,
  target: 50,
};
const SAMPLE_EXERCISE_SLUG = 'barbell-squats';

function PreviewStat({
  tone,
  label,
  value,
  caption,
  icon,
}: {
  tone: 'brand.mint' | 'brand.leaf';
  label: string;
  value: string;
  caption: string;
  icon: ReactNode;
}) {
  return (
    <Card sx={{ bgcolor: tone, color: 'brand.forest', boxShadow: 'none' }}>
      <CardContent sx={{ p: 2.75 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="subtitle2" sx={{ color: 'brand.onTile' }}>
            {label}
          </Typography>
          <Box sx={{ ...iconBadgeSx(36, 12), bgcolor: overlay.onLightTile }}>{icon}</Box>
        </Box>
        <Typography variant="h2" sx={{ color: 'brand.forest', lineHeight: 1.05, mb: 0.5 }}>
          {value}
        </Typography>
        <Typography variant="caption" sx={{ color: 'brand.onTile', fontWeight: 600 }}>
          {caption}
        </Typography>
      </CardContent>
    </Card>
  );
}

function PreviewChallenge() {
  const { title, rank, of, done, target } = SAMPLE_CHALLENGE;
  const percent = Math.round((done / target) * 100);
  return (
    <Card
      sx={{ gridColumn: '1 / -1', bgcolor: 'brand.pine', color: 'common.white', boxShadow: 'none' }}
    >
      <CardContent sx={{ p: 2.75 }}>
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.25 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ChallengeIcon sx={{ fontSize: 20, color: 'brand.leaf' }} />
            <Typography variant="subtitle1" sx={{ color: 'common.white' }}>
              {title}
            </Typography>
          </Box>
          <Chip
            label={`Rank #${rank} of ${of}`}
            size="small"
            sx={{
              bgcolor: overlay.onPineTile,
              color: 'common.white',
              height: 24,
              fontSize: '0.75rem',
            }}
          />
        </Box>
        <LinearProgress
          variant="determinate"
          value={percent}
          sx={{
            mb: 1,
            height: 8,
            bgcolor: overlay.progressTrack,
            '& .MuiLinearProgress-bar': { bgcolor: 'brand.leaf' },
          }}
        />
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="caption" sx={{ color: 'brand.tint' }}>
            {done.toFixed(1)} / {target} km completed
          </Typography>
          <Typography variant="caption" sx={{ color: 'brand.leaf', fontWeight: 700 }}>
            {percent}%
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

function PreviewAnatomy() {
  return (
    <Card sx={{ gridColumn: '1 / -1', bgcolor: 'background.paper', color: 'text.primary' }}>
      <CardContent
        sx={{
          p: 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75 }}>
          <Box sx={{ ...iconBadgeSx(44, 14), bgcolor: 'brand.tint', color: 'primary.main' }}>
            <AnatomyIcon />
          </Box>
          <Box>
            <Typography variant="subtitle2" sx={{ color: 'text.primary' }}>
              Interactive 3D Muscle Anatomy
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Inspect primary & stabilizer muscles before every lift
            </Typography>
          </Box>
        </Box>
        <LinkButton
          href={`${site.exercisesPath}/${SAMPLE_EXERCISE_SLUG}`}
          size="small"
          variant="outlined"
          sx={{ flexShrink: 0 }}
        >
          Try It
        </LinkButton>
      </CardContent>
    </Card>
  );
}

/** Bento grid of sample tiles previewing the dashboard, challenges and exercise guide. */
export function HeroPreview() {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
      <PreviewStat
        tone="brand.mint"
        label="Distance (30d)"
        value="128 km"
        caption="Synced from runs & rides"
        icon={<RunIcon fontSize="small" />}
      />
      <PreviewStat
        tone="brand.leaf"
        label="Active Streak"
        value="19 days"
        caption="Personal consistency record"
        icon={<StreakIcon fontSize="small" />}
      />
      <PreviewChallenge />
      <PreviewAnatomy />
    </Box>
  );
}
