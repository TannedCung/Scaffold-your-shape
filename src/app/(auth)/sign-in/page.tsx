'use client';

import React from 'react';
import { signIn } from 'next-auth/react';
import { Box, Card, CardContent, Typography, Button, Container, Stack } from '@mui/material';
import {
  Google as GoogleIcon,
  FitnessCenter as WorkoutIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import Link from 'next/link';

export default function SignInPage() {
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
          <Button
            component={Link}
            href="/"
            startIcon={<ArrowBackIcon />}
            size="small"
            sx={{ color: 'text.secondary' }}
          >
            Back to Home
          </Button>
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
              Sign in to continue to Scaffold Your Shape
            </Typography>
          </Box>

          <CardContent sx={{ p: 4 }}>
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
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'brand.well',
                },
              }}
              onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
            >
              Continue with Google
            </Button>

            <Stack
              direction="row"
              spacing={2}
              sx={{
                justifyContent: 'center',
                mt: 3,
                pt: 2.5,
                borderTop: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography
                component={Link}
                href="/privacy"
                variant="caption"
                color="text.secondary"
                sx={{ textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
              >
                Privacy Policy
              </Typography>
              <Typography variant="caption" color="text.disabled">
                •
              </Typography>
              <Typography
                component={Link}
                href="/terms"
                variant="caption"
                color="text.secondary"
                sx={{ textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
              >
                Terms of Service
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
