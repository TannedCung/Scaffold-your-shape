import { Box, Card, CardContent, Container, Typography } from '@mui/material';
import {
  AccessibilityNew as AnatomyIcon,
  Groups as ClubIcon,
  Sync as SyncIcon,
} from '@mui/icons-material';
import { iconBadgeSx } from '@/features/landing/styles';

const STEPS = [
  {
    icon: <SyncIcon />,
    title: 'Sign in & Connect Strava',
    body: 'Sign in with Google in seconds. Optionally connect Strava to pull your outdoor activities automatically.',
  },
  {
    icon: <AnatomyIcon />,
    title: 'Log Workouts & Explore 3D Guides',
    body: 'Browse 18 guided movements with interactive 3D muscle highlighting and video walkthroughs.',
  },
  {
    icon: <ClubIcon />,
    title: 'Join Clubs & Climb Leaderboards',
    body: 'Team up in running or gym clubs, launch monthly challenges, and track every milestone on your dashboard.',
  },
];

/** Three numbered onboarding steps. */
export function HowItWorks() {
  return (
    <Box component="section" id="how-it-works" sx={{ py: { xs: 7, md: 9 }, bgcolor: 'brand.well' }}>
      <Container maxWidth="lg">
        <Typography variant="h3" component="h2" sx={{ textAlign: 'center', mb: 5 }}>
          Up and Running in Three Steps
        </Typography>
        <Box
          sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3 }}
        >
          {STEPS.map((step, i) => (
            <Card key={step.title} sx={{ bgcolor: 'background.paper' }}>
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
                    sx={{ ...iconBadgeSx(42, 14), bgcolor: 'brand.tint', color: 'primary.main' }}
                  >
                    {step.icon}
                  </Box>
                  <Typography
                    variant="h4"
                    component="span"
                    sx={{ color: 'brand.mint', fontWeight: 700 }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </Typography>
                </Box>
                <Typography variant="h5" component="h3" sx={{ mb: 1 }}>
                  {step.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  {step.body}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
