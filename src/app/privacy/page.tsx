import type { Metadata } from 'next';
import { Box, Button, Card, CardContent, Container, Typography } from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Scaffold Your Shape collects, uses, and protects your fitness data.',
};

export default function PrivacyPolicyPage() {
  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 6 }}>
      <Container maxWidth="md">
        <Link href="/" style={{ textDecoration: 'none' }}>
          <Button
            startIcon={<ArrowBackIcon />}
            size="small"
            sx={{ mb: 3, color: 'text.secondary' }}
          >
            Back to Home
          </Button>
        </Link>
        <Card>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="h2" component="h1" sx={{ mb: 1 }}>
              Privacy Policy
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Effective date: December 2026
            </Typography>

            <Typography variant="h5" sx={{ mb: 1 }}>
              1. Data We Collect
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
              When you sign in with Google, we store your name, email address, and profile avatar to
              create your Scaffold Your Shape account. When you log workouts or connect Strava, we
              store your activity metrics, routes, club memberships, and challenge progress.
            </Typography>

            <Typography variant="h5" sx={{ mb: 1 }}>
              2. How We Use Your Data
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
              Your fitness data is used solely to display your personal statistics, power club feeds
              and challenge leaderboards you choose to join, and synchronize connected third-party
              services such as Strava. We never sell your personal or health data.
            </Typography>

            <Typography variant="h5" sx={{ mb: 1 }}>
              3. Connected Services & Deletion
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              You may disconnect Strava at any time from your Profile page or request deletion of
              your account and associated activities by contacting the repository maintainers on
              GitHub.
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
