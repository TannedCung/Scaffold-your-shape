'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { Alert, Box, Button, Card, CardContent, Container, Stack, Typography } from '@mui/material';
import { FitnessCenter as WorkoutIcon, Google as GoogleIcon } from '@mui/icons-material';
import { LEGAL_LINKS, site } from '@/config/site';
import { BackButton } from '@/ui/BackButton';

export function SignInCard({ callbackUrl, failed }: { callbackUrl: string; failed: boolean }) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        bgcolor: 'background.default',
        py: 6,
      }}
    >
      <Container maxWidth="xs">
        <Box sx={{ mb: 2.5 }}>
          <BackButton href="/" label="Back to Home" />
        </Box>

        <Card sx={{ overflow: 'hidden' }}>
          <Box
            sx={{
              bgcolor: 'brand.forest',
              color: 'common.white',
              px: 4,
              py: 3.5,
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '16px',
                bgcolor: 'brand.mint',
                color: 'brand.forest',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 1.5,
              }}
            >
              <WorkoutIcon />
            </Box>
            <Typography variant="h4" component="h1" sx={{ color: 'common.white', mb: 0.5 }}>
              Welcome Back
            </Typography>
            <Typography variant="body2" sx={{ color: 'brand.tint' }}>
              Sign in to continue to {site.name}
            </Typography>
          </Box>

          <CardContent sx={{ p: 4 }}>
            {failed && (
              <Alert severity="error" sx={{ mb: 3 }}>
                Sign-in failed. Please try again.
              </Alert>
            )}
            <Button
              variant="outlined"
              fullWidth
              size="large"
              startIcon={<GoogleIcon sx={{ color: 'primary.main' }} />}
              sx={{
                py: 1.5,
                color: 'text.primary',
                borderColor: 'divider',
                fontWeight: 600,
                '&:hover': { borderColor: 'primary.main', bgcolor: 'brand.well' },
              }}
              onClick={() => signIn('google', { callbackUrl })}
            >
              Continue with Google
            </Button>

            <Stack
              direction="row"
              spacing={2}
              divider={
                <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                  •
                </Typography>
              }
              sx={{
                justifyContent: 'center',
                mt: 3,
                pt: 2.5,
                borderTop: 1,
                borderColor: 'divider',
              }}
            >
              {LEGAL_LINKS.map((link) => (
                <Typography
                  key={link.href}
                  component={Link}
                  href={link.href}
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    textDecoration: 'none',
                    '&:hover': { color: 'primary.main' },
                  }}
                >
                  {link.label}
                </Typography>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
