'use client';

import { signIn } from 'next-auth/react';
import { Alert, Box, Button, Card, CardContent, Container, Typography } from '@mui/material';
import { Google as GoogleIcon } from '@mui/icons-material';
import { motion } from 'framer-motion';

export function SignInCard({ callbackUrl, failed }: { callbackUrl: string; failed: boolean }) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', backgroundColor: 'background.default', py: 8 }}>
      <Container maxWidth="sm" sx={{ display: 'flex', alignItems: 'center' }}>
        <Card sx={{ width: '100%', borderRadius: 3, boxShadow: 3, overflow: 'hidden', p: 0 }}>
          <Box sx={{ height: 8, width: '100%', backgroundColor: 'primary.main' }} />
          <CardContent
            component={motion.div}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            sx={{ p: 4 }}
          >
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
                Welcome Back
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                Sign in to continue to Scaffold Your Shape
              </Typography>
            </Box>
            {failed && (
              <Alert severity="error" sx={{ mb: 3 }}>
                Sign-in failed. Please try again.
              </Alert>
            )}
            <Button
              variant="outlined"
              fullWidth
              startIcon={<GoogleIcon />}
              sx={{
                py: 1.5,
                mb: 3,
                borderColor: 'divider',
                color: 'text.primary',
                '&:hover': { borderColor: 'text.secondary', backgroundColor: 'brand.well' },
              }}
              onClick={() => signIn('google', { callbackUrl })}
            >
              Sign in with Google
            </Button>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
