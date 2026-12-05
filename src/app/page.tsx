'use client';

import React from 'react';
import {
  Box,
  Button,
  Chip,
  Container,
  Typography,
  Card,
  CardContent,
  Stack,
  Divider,
  LinearProgress,
} from '@mui/material';
import {
  DirectionsRun as RunIcon,
  FitnessCenter as WorkoutIcon,
  Groups as ClubIcon,
  EmojiEvents as ChallengeIcon,
  Timeline as StreakIcon,
  AccessibilityNew as AnatomyIcon,
  Sync as SyncIcon,
  ArrowForward as ArrowForwardIcon,
  CheckCircleOutlined as CheckIcon,
} from '@mui/icons-material';
import Link from 'next/link';
import Image from 'next/image';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Scaffold Your Shape',
  applicationCategory: 'HealthApplication',
  operatingSystem: 'Web',
  description:
    'Log indoor exercises and outdoor activities, explore interactive 3D muscle targeting, sync Strava activities, and compete in clubs and fitness challenges.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
};

export default function Home() {
  return (
    <Box
      sx={{
        bgcolor: 'background.default',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Sticky Top Navigation */}
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          bgcolor: 'rgba(21, 51, 45, 0.94)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(163, 209, 198, 0.14)',
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              minHeight: 68,
              gap: 2,
            }}
          >
            <Link
              href="/"
              style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '12px',
                  bgcolor: 'brand.mint',
                  color: 'brand.forest',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <WorkoutIcon fontSize="small" />
              </Box>
              <Typography
                variant="h6"
                sx={{ color: 'common.white', fontWeight: 700, letterSpacing: '-0.01em' }}
              >
                Scaffold Your Shape
              </Typography>
            </Link>

            <Stack
              direction="row"
              spacing={1}
              sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}
            >
              <Button
                component="a"
                href="#features"
                sx={{ color: 'brand.tint', '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' } }}
              >
                Features
              </Button>
              <Button
                component="a"
                href="#how-it-works"
                sx={{ color: 'brand.tint', '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' } }}
              >
                How It Works
              </Button>
              <Button
                component={Link}
                href="/workouts/exercises"
                sx={{ color: 'brand.tint', '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' } }}
              >
                3D Exercise Guide
              </Button>
            </Stack>

            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Button
                component={Link}
                href="/sign-in"
                variant="text"
                sx={{
                  color: 'common.white',
                  display: { xs: 'none', sm: 'inline-flex' },
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
                }}
              >
                Sign In
              </Button>
              <Button
                component={Link}
                href="/sign-in"
                variant="contained"
                sx={{
                  bgcolor: 'brand.mint',
                  color: 'brand.forest',
                  fontWeight: 700,
                  '&:hover': { bgcolor: 'brand.leaf' },
                }}
              >
                Get Started
              </Button>
            </Stack>
          </Box>
        </Container>
      </Box>

      <Box component="main" sx={{ flexGrow: 1 }}>
        {/* Bento Hero Section */}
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
              {/* Left Column — Headline & Actions */}
              <Box>
                <Chip
                  label="Workouts • Strava Sync • Clubs & Challenges"
                  size="small"
                  sx={{
                    mb: 2.5,
                    bgcolor: 'rgba(163, 209, 198, 0.16)',
                    color: 'brand.mint',
                    border: '1px solid rgba(163, 209, 198, 0.28)',
                    px: 1,
                  }}
                />
                <Typography
                  variant="h1"
                  component="h1"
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
                  sx={{
                    mb: 4,
                    color: 'brand.tint',
                    fontWeight: 400,
                    lineHeight: 1.6,
                    maxWidth: 540,
                  }}
                >
                  Log strength sets and outdoor miles, inspect targeted muscles in interactive 3D,
                  and stay accountable with clubs and live challenge leaderboards.
                </Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 4 }}>
                  <Button
                    component={Link}
                    href="/sign-in"
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForwardIcon />}
                    sx={{
                      px: 4,
                      py: 1.6,
                      bgcolor: 'brand.mint',
                      color: 'brand.forest',
                      fontWeight: 700,
                      '&:hover': { bgcolor: 'brand.leaf' },
                    }}
                  >
                    Start Tracking Free
                  </Button>
                  <Button
                    component={Link}
                    href="/workouts/exercises"
                    variant="outlined"
                    size="large"
                    sx={{
                      px: 3.5,
                      py: 1.6,
                      borderColor: 'rgba(163, 209, 198, 0.45)',
                      color: 'common.white',
                      '&:hover': {
                        borderColor: 'brand.mint',
                        bgcolor: 'rgba(163, 209, 198, 0.08)',
                      },
                    }}
                  >
                    Explore 3D Exercise Guide
                  </Button>
                </Stack>

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={{ xs: 1, sm: 3 }}
                  sx={{ color: 'brand.mint' }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckIcon sx={{ fontSize: 18 }} />
                    <Typography variant="body2" sx={{ color: 'brand.tint' }}>
                      1-click Strava activity import
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckIcon sx={{ fontSize: 18 }} />
                    <Typography variant="body2" sx={{ color: 'brand.tint' }}>
                      18 guided movements with 3D anatomy
                    </Typography>
                  </Box>
                </Stack>
              </Box>

              {/* Right Column — Live Bento Preview Grid */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 2,
                }}
              >
                {/* Tile 1: Mint Distance */}
                <Card
                  sx={{
                    bgcolor: 'brand.mint',
                    color: 'brand.forest',
                    boxShadow: 'none',
                  }}
                >
                  <CardContent sx={{ p: 2.75 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2,
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ color: 'brand.onTile' }}>
                        Distance (30d)
                      </Typography>
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '12px',
                          bgcolor: 'rgba(255,255,255,0.55)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <RunIcon fontSize="small" />
                      </Box>
                    </Box>
                    <Typography
                      variant="h2"
                      sx={{ color: 'brand.forest', lineHeight: 1.05, mb: 0.5 }}
                    >
                      128 km
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'brand.onTile', fontWeight: 600 }}>
                      Synced from runs & rides
                    </Typography>
                  </CardContent>
                </Card>

                {/* Tile 2: Leaf Streak */}
                <Card
                  sx={{
                    bgcolor: 'brand.leaf',
                    color: 'brand.forest',
                    boxShadow: 'none',
                  }}
                >
                  <CardContent sx={{ p: 2.75 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2,
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ color: 'brand.onTile' }}>
                        Active Streak
                      </Typography>
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '12px',
                          bgcolor: 'rgba(255,255,255,0.55)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <StreakIcon fontSize="small" />
                      </Box>
                    </Box>
                    <Typography
                      variant="h2"
                      sx={{ color: 'brand.forest', lineHeight: 1.05, mb: 0.5 }}
                    >
                      19 days
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'brand.onTile', fontWeight: 600 }}>
                      Personal consistency record
                    </Typography>
                  </CardContent>
                </Card>

                {/* Tile 3: Wide Pine Challenge Progress */}
                <Card
                  sx={{
                    gridColumn: '1 / -1',
                    bgcolor: 'brand.pine',
                    color: 'common.white',
                    boxShadow: 'none',
                  }}
                >
                  <CardContent sx={{ p: 2.75 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 1.25,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ChallengeIcon sx={{ fontSize: 20, color: 'brand.leaf' }} />
                        <Typography variant="subtitle1" sx={{ color: 'common.white' }}>
                          50K Pine Trail Challenge
                        </Typography>
                      </Box>
                      <Chip
                        label="Rank #2 of 28"
                        size="small"
                        sx={{
                          bgcolor: 'rgba(255,255,255,0.16)',
                          color: 'common.white',
                          height: 24,
                          fontSize: '0.75rem',
                        }}
                      />
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={76}
                      sx={{
                        mb: 1,
                        height: 8,
                        bgcolor: 'rgba(255,255,255,0.2)',
                        '& .MuiLinearProgress-bar': { bgcolor: 'brand.leaf' },
                      }}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="caption" sx={{ color: 'brand.tint' }}>
                        38.0 / 50 km completed
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'brand.leaf', fontWeight: 700 }}>
                        76%
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>

                {/* Tile 4: Wide Cream/Card Anatomy & Club Preview */}
                <Card
                  sx={{
                    gridColumn: '1 / -1',
                    bgcolor: 'background.paper',
                    color: 'text.primary',
                  }}
                >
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
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: '14px',
                          bgcolor: 'brand.tint',
                          color: 'primary.main',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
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
                    <Button
                      component={Link}
                      href="/workouts/exercises/barbell-squats"
                      size="small"
                      variant="outlined"
                      sx={{ flexShrink: 0 }}
                    >
                      Try It
                    </Button>
                  </CardContent>
                </Card>
              </Box>
            </Box>
          </Container>
        </Box>

        {/* Bento Features Grid */}
        <Box component="section" id="features" sx={{ py: { xs: 8, md: 11 } }}>
          <Container maxWidth="lg">
            <Box sx={{ textAlign: 'center', maxWidth: 680, mx: 'auto', mb: 6 }}>
              <Typography
                variant="overline"
                sx={{ color: 'primary.main', display: 'block', mb: 1 }}
              >
                BENTO WORKSPACE FOR ATHLETES
              </Typography>
              <Typography variant="h2" component="h2" sx={{ mb: 1.5 }}>
                Everything You Need to Train & Compete
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Whether you lift indoors, run trails at dawn, or organize club challenges, every
                metric lives in a calm, distraction-free layout.
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
                gap: 3,
              }}
            >
              <Card
                sx={{
                  bgcolor: 'brand.mint',
                  color: 'brand.forest',
                  boxShadow: 'none',
                }}
              >
                <CardContent sx={{ p: 3.5 }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      p: 1.75,
                      borderRadius: '16px',
                      bgcolor: 'rgba(255,255,255,0.55)',
                      mb: 2.5,
                    }}
                  >
                    <WorkoutIcon fontSize="large" />
                  </Box>
                  <Typography variant="h5" component="h3" sx={{ mb: 1, fontWeight: 700 }}>
                    Strength & Workouts
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'brand.onTile', lineHeight: 1.6 }}>
                    Log sets, reps, and duration across strength, cardio, and mobility sessions with
                    3D muscle maps.
                  </Typography>
                </CardContent>
              </Card>

              <Card
                sx={{
                  bgcolor: 'brand.leaf',
                  color: 'brand.forest',
                  boxShadow: 'none',
                }}
              >
                <CardContent sx={{ p: 3.5 }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      p: 1.75,
                      borderRadius: '16px',
                      bgcolor: 'rgba(255,255,255,0.55)',
                      mb: 2.5,
                    }}
                  >
                    <RunIcon fontSize="large" />
                  </Box>
                  <Typography variant="h5" component="h3" sx={{ mb: 1, fontWeight: 700 }}>
                    Outdoor & Strava Sync
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'brand.onTile', lineHeight: 1.6 }}>
                    Import runs, rides, walks, and swims from Strava complete with GPS route maps,
                    splits, and pace metrics.
                  </Typography>
                </CardContent>
              </Card>

              <Card
                sx={{
                  bgcolor: 'brand.pine',
                  color: 'common.white',
                  boxShadow: 'none',
                }}
              >
                <CardContent sx={{ p: 3.5 }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      p: 1.75,
                      borderRadius: '16px',
                      bgcolor: 'rgba(255,255,255,0.16)',
                      mb: 2.5,
                    }}
                  >
                    <ChallengeIcon fontSize="large" />
                  </Box>
                  <Typography variant="h5" component="h3" sx={{ mb: 1, fontWeight: 700 }}>
                    Live Challenges
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'brand.tint', lineHeight: 1.6 }}>
                    Set distance or rep goals, customize point conversion rules, and climb real-time
                    leaderboards.
                  </Typography>
                </CardContent>
              </Card>

              <Card
                sx={{
                  bgcolor: 'brand.forest',
                  color: 'common.white',
                  boxShadow: 'none',
                }}
              >
                <CardContent sx={{ p: 3.5 }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      p: 1.75,
                      borderRadius: '16px',
                      bgcolor: 'rgba(163,209,198,0.18)',
                      color: 'brand.mint',
                      mb: 2.5,
                    }}
                  >
                    <ClubIcon fontSize="large" />
                  </Box>
                  <Typography variant="h5" component="h3" sx={{ mb: 1, fontWeight: 700 }}>
                    Training Clubs
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'brand.mint', lineHeight: 1.6 }}>
                    Create public or private clubs, celebrate teammates&apos; PRs with reactions,
                    and track weekly rankings.
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          </Container>
        </Box>

        {/* How It Works Strip */}
        <Box
          component="section"
          id="how-it-works"
          sx={{ py: { xs: 7, md: 9 }, bgcolor: 'brand.well' }}
        >
          <Container maxWidth="lg">
            <Typography variant="h3" component="h2" sx={{ textAlign: 'center', mb: 5 }}>
              Up and Running in Three Steps
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                gap: 3,
              }}
            >
              {[
                {
                  step: '01',
                  icon: <SyncIcon />,
                  title: 'Sign in & Connect Strava',
                  desc: 'Sign in with Google in seconds. Optionally connect Strava to pull your outdoor activities automatically.',
                },
                {
                  step: '02',
                  icon: <AnatomyIcon />,
                  title: 'Log Workouts & Explore 3D Guides',
                  desc: 'Browse 18 guided movements with interactive 3D muscle highlighting and video walkthroughs.',
                },
                {
                  step: '03',
                  icon: <ClubIcon />,
                  title: 'Join Clubs & Climb Leaderboards',
                  desc: 'Team up in running or gym clubs, launch monthly challenges, and track every milestone on your dashboard.',
                },
              ].map((item) => (
                <Card key={item.step} sx={{ bgcolor: 'background.paper' }}>
                  <CardContent sx={{ p: 3.5 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2,
                      }}
                    >
                      <Box
                        sx={{
                          width: 42,
                          height: 42,
                          borderRadius: '14px',
                          bgcolor: 'brand.tint',
                          color: 'primary.main',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {item.icon}
                      </Box>
                      <Typography variant="h4" sx={{ color: 'brand.mint', fontWeight: 700 }}>
                        {item.step}
                      </Typography>
                    </Box>
                    <Typography variant="h5" component="h3" sx={{ mb: 1 }}>
                      {item.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                      {item.desc}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Container>
        </Box>

        {/* Rounded Bento Call to Action */}
        <Box component="section" sx={{ py: { xs: 8, md: 10 } }}>
          <Container maxWidth="lg">
            <Card
              sx={{
                bgcolor: 'brand.forest',
                color: 'common.white',
                p: { xs: 4, md: 7 },
                textAlign: 'center',
                boxShadow: 'none',
              }}
            >
              <Typography variant="h2" component="h2" sx={{ color: 'common.white', mb: 1.5 }}>
                Ready to Start Your Fitness Journey?
              </Typography>
              <Typography
                variant="h6"
                component="p"
                sx={{ color: 'brand.tint', fontWeight: 400, mb: 4, maxWidth: 560, mx: 'auto' }}
              >
                Create your free profile, log your first workout, or jump into a club challenge
                today.
              </Typography>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ justifyContent: 'center' }}
              >
                <Button
                  component={Link}
                  href="/sign-in"
                  variant="contained"
                  size="large"
                  sx={{
                    px: 5,
                    py: 1.6,
                    bgcolor: 'brand.mint',
                    color: 'brand.forest',
                    fontWeight: 700,
                    '&:hover': { bgcolor: 'brand.leaf' },
                  }}
                >
                  Join Scaffold Your Shape
                </Button>
                <Button
                  component={Link}
                  href="/workouts/exercises"
                  variant="outlined"
                  size="large"
                  sx={{
                    px: 4,
                    py: 1.6,
                    borderColor: 'rgba(163, 209, 198, 0.45)',
                    color: 'common.white',
                    '&:hover': {
                      borderColor: 'brand.mint',
                      bgcolor: 'rgba(163, 209, 198, 0.08)',
                    },
                  }}
                >
                  View Exercise Library
                </Button>
              </Stack>
            </Card>
          </Container>
        </Box>
      </Box>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          py: 4,
          bgcolor: 'brand.well',
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              &copy; {new Date().getFullYear()} Scaffold Your Shape. All rights reserved.
            </Typography>

            <Stack
              direction="row"
              spacing={3}
              divider={<Divider orientation="vertical" flexItem />}
            >
              <Typography
                component={Link}
                href="/workouts/exercises"
                variant="body2"
                color="text.secondary"
                sx={{ textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
              >
                Exercises
              </Typography>
              <Typography
                component={Link}
                href="/privacy"
                variant="body2"
                color="text.secondary"
                sx={{ textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
              >
                Privacy Policy
              </Typography>
              <Typography
                component={Link}
                href="/terms"
                variant="body2"
                color="text.secondary"
                sx={{ textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
              >
                Terms of Service
              </Typography>
            </Stack>

            <Image
              src="/api_logo_pwrdBy_strava_stack_orange.svg"
              alt="Powered by Strava"
              width={110}
              height={32}
            />
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
