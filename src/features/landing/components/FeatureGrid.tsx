import type { ReactNode } from 'react';
import { Box, Card, CardContent, Container, Typography } from '@mui/material';
import {
  DirectionsRun as RunIcon,
  EmojiEvents as ChallengeIcon,
  FitnessCenter as WorkoutIcon,
  Groups as ClubIcon,
} from '@mui/icons-material';
import { overlay } from '@/features/landing/styles';

type Tone = 'mint' | 'leaf' | 'pine' | 'forest';

const TONES: Record<
  Tone,
  { bg: string; fg: string; body: string; badgeBg: string; badgeFg?: string }
> = {
  mint: {
    bg: 'brand.mint',
    fg: 'brand.forest',
    body: 'brand.onTile',
    badgeBg: overlay.onLightTile,
  },
  leaf: {
    bg: 'brand.leaf',
    fg: 'brand.forest',
    body: 'brand.onTile',
    badgeBg: overlay.onLightTile,
  },
  pine: { bg: 'brand.pine', fg: 'common.white', body: 'brand.tint', badgeBg: overlay.onPineTile },
  forest: {
    bg: 'brand.forest',
    fg: 'common.white',
    body: 'brand.mint',
    badgeBg: overlay.onForestTile,
    badgeFg: 'brand.mint',
  },
};

const FEATURES: { tone: Tone; icon: ReactNode; title: string; body: string }[] = [
  {
    tone: 'mint',
    icon: <WorkoutIcon fontSize="large" />,
    title: 'Strength & Workouts',
    body: 'Log sets, reps, and duration across strength, cardio, and mobility sessions with 3D muscle maps.',
  },
  {
    tone: 'leaf',
    icon: <RunIcon fontSize="large" />,
    title: 'Outdoor & Strava Sync',
    body: 'Import runs, rides, walks, and swims from Strava complete with GPS route maps, splits, and pace metrics.',
  },
  {
    tone: 'pine',
    icon: <ChallengeIcon fontSize="large" />,
    title: 'Live Challenges',
    body: 'Set distance or rep goals, customize point conversion rules, and climb real-time leaderboards.',
  },
  {
    tone: 'forest',
    icon: <ClubIcon fontSize="large" />,
    title: 'Training Clubs',
    body: 'Create public or private clubs, celebrate teammates’ PRs with reactions, and track weekly rankings.',
  },
];

/** "Everything you need" section: one brand-colour tile per feature area. */
export function FeatureGrid() {
  return (
    <Box component="section" id="features" sx={{ py: { xs: 8, md: 11 } }}>
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', maxWidth: 680, mx: 'auto', mb: 6 }}>
          <Typography variant="overline" sx={{ color: 'primary.main', display: 'block', mb: 1 }}>
            BENTO WORKSPACE FOR ATHLETES
          </Typography>
          <Typography variant="h2" sx={{ mb: 1.5 }}>
            Everything You Need to Train & Compete
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Whether you lift indoors, run trails at dawn, or organize club challenges, every metric
            lives in a calm, distraction-free layout.
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: 3,
          }}
        >
          {FEATURES.map((feature) => {
            const t = TONES[feature.tone];
            return (
              <Card key={feature.title} sx={{ bgcolor: t.bg, color: t.fg, boxShadow: 'none' }}>
                <CardContent sx={{ p: 3.5 }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      p: 1.75,
                      borderRadius: '16px',
                      bgcolor: t.badgeBg,
                      color: t.badgeFg,
                      mb: 2.5,
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Typography variant="h5" component="h3" sx={{ mb: 1, fontWeight: 700 }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: t.body, lineHeight: 1.6 }}>
                    {feature.body}
                  </Typography>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      </Container>
    </Box>
  );
}
