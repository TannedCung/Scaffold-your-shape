import { Box, Chip, Container, Stack, Typography } from '@mui/material';
import {
  ArrowForward as ArrowForwardIcon,
  CheckCircleOutlined as CheckIcon,
} from '@mui/icons-material';
import { LinkButton } from '@/ui/LinkButton';
import { site } from '@/config/site';
import { HeroPreview } from '@/features/landing/components/HeroPreview';
import { mintButtonSx, outlinedOnDarkSx, overlay } from '@/features/landing/styles';

const HIGHLIGHTS = ['1-click Strava activity import', '18 guided movements with 3D anatomy'];

/** Headline, calls to action and a bento preview of the app. */
export function LandingHero() {
  return (
    <Box
      component="section"
      sx={{
        pt: { xs: 6, md: 9 },
        pb: { xs: 8, md: 11 },
        bgcolor: 'brand.forest',
        color: 'common.white',
        overflow: 'hidden',
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.08fr 0.92fr' },
            gap: { xs: 5, md: 6 },
            alignItems: 'center',
          }}
        >
          <Box>
            <Chip
              label="Workouts • Strava Sync • Clubs & Challenges"
              size="small"
              sx={{
                mb: 2.5,
                bgcolor: overlay.mintChip,
                color: 'brand.mint',
                border: `1px solid ${overlay.mintChipBorder}`,
                px: 1,
              }}
            />
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '2.5rem', sm: '3.25rem', md: '3.65rem' },
                lineHeight: 1.08,
                fontWeight: 700,
                mb: 2.5,
                color: 'common.white',
              }}
            >
              Build Consistent Fitness, Shape by Shape.
            </Typography>
            <Typography
              variant="h6"
              component="p"
              sx={{ mb: 4, color: 'brand.tint', fontWeight: 400, lineHeight: 1.6, maxWidth: 540 }}
            >
              Log strength sets and outdoor miles, inspect targeted muscles in interactive 3D, and
              stay accountable with clubs and live challenge leaderboards.
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 4 }}>
              <LinkButton
                href={site.signInPath}
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                sx={{ ...mintButtonSx, px: 4, py: 1.6 }}
              >
                Start Tracking Free
              </LinkButton>
              <LinkButton
                href={site.exercisesPath}
                variant="outlined"
                size="large"
                sx={{ ...outlinedOnDarkSx, px: 3.5, py: 1.6 }}
              >
                Explore 3D Exercise Guide
              </LinkButton>
            </Stack>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 1, sm: 3 }}
              sx={{ color: 'brand.mint' }}
            >
              {HIGHLIGHTS.map((text) => (
                <Box key={text} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckIcon sx={{ fontSize: 18 }} />
                  <Typography variant="body2" sx={{ color: 'brand.tint' }}>
                    {text}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Box>

          <HeroPreview />
        </Box>
      </Container>
    </Box>
  );
}
