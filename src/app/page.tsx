import { Box, Button, Container, Grid, Typography } from '@mui/material';
import {
  DirectionsRun as RunIcon,
  FitnessCenter as WorkoutIcon,
  Groups as ClubIcon,
  EmojiEvents as ChallengeIcon,
} from '@mui/icons-material';
import type { ReactNode } from 'react';
import { site } from '@/config/site';
import { BrandTile, type BrandTone } from '@/ui/BrandTile';
import { Pressable, Reveal } from '@/ui/motion';
import Footer from '@/ui/shell/Footer';

const FEATURES: { tone: BrandTone; icon: ReactNode; title: string; body: string }[] = [
  {
    tone: 'mint',
    icon: <WorkoutIcon fontSize="large" />,
    title: 'Track Workouts',
    body: 'Record and monitor your exercises with detailed statistics and progress tracking.',
  },
  {
    tone: 'leaf',
    icon: <RunIcon fontSize="large" />,
    title: 'Outdoor Activities',
    body: 'Log your running, walking, swimming and other outdoor activities in one place.',
  },
  {
    tone: 'pine',
    icon: <ChallengeIcon fontSize="large" />,
    title: 'Challenges',
    body: 'Join fitness challenges to test your limits and compete with others.',
  },
  {
    tone: 'forest',
    icon: <ClubIcon fontSize="large" />,
    title: 'Fitness Community',
    body: 'Connect with like-minded people in clubs and share your fitness journey.',
  },
];

export default function Home() {
  return (
    <Box sx={{ bgcolor: 'background.default' }}>
      <Box
        component="section"
        sx={{
          pt: { xs: 10, md: 12 },
          pb: { xs: 8, md: 10 },
          bgcolor: 'brand.forest',
          color: 'common.white',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ width: { xs: '100%', md: '50%' } }}>
            <Reveal>
              <Typography
                variant="h2"
                component="h1"
                sx={{ fontSize: { xs: '2.5rem', md: '3.5rem' }, fontWeight: 'bold', mb: 2 }}
              >
                {site.tagline}
              </Typography>
            </Reveal>
            <Reveal delay={0.1}>
              <Typography variant="h5" component="p" sx={{ mb: 4, opacity: 0.9 }}>
                Monitor your exercises, join challenges, and connect with like-minded fitness
                enthusiasts with {site.name}.
              </Typography>
            </Reveal>
            <Reveal delay={0.2}>
              <Pressable>
                <Button
                  href={site.signInPath}
                  variant="contained"
                  size="large"
                  sx={{
                    px: 4,
                    py: 1.5,
                    bgcolor: 'brand.mint',
                    color: 'brand.forest',
                    '&:hover': { bgcolor: 'brand.leaf' },
                  }}
                >
                  Get Started
                </Button>
              </Pressable>
            </Reveal>
          </Box>
        </Container>
      </Box>

      <Container component="section" maxWidth="lg" sx={{ py: { xs: 8, md: 10 } }}>
        <Reveal inView>
          <Typography
            variant="h3"
            component="h2"
            sx={{ mb: 6, fontWeight: 'bold', textAlign: 'center' }}
          >
            Why Choose {site.name}?
          </Typography>
        </Reveal>
        <Grid container spacing={4}>
          {FEATURES.map((feature, i) => (
            <Grid key={feature.title} size={{ xs: 12, sm: 6, md: 3 }}>
              <BrandTile
                tone={feature.tone}
                icon={feature.icon}
                title={feature.title}
                delay={i * 0.1}
              >
                {feature.body}
              </BrandTile>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Box
        component="section"
        sx={{
          bgcolor: 'primary.main',
          color: 'common.white',
          py: { xs: 8, md: 10 },
          textAlign: 'center',
        }}
      >
        <Container maxWidth="md">
          <Reveal inView>
            <Typography variant="h3" component="h2" sx={{ fontWeight: 'bold', mb: 1 }}>
              Ready to Start Your Fitness Journey?
            </Typography>
            <Typography variant="h6" component="p" sx={{ mb: 4, opacity: 0.9 }}>
              Join thousands of users already tracking their fitness goals.
            </Typography>
            <Pressable>
              <Button
                href={site.signInPath}
                variant="contained"
                size="large"
                sx={{
                  px: 6,
                  py: 1.5,
                  bgcolor: 'common.white',
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'brand.tint' },
                }}
              >
                Join Now
              </Button>
            </Pressable>
          </Reveal>
        </Container>
      </Box>

      <Footer />
    </Box>
  );
}
