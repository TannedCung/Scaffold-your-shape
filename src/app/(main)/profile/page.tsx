import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Container } from '@mui/material';
import { LoadingState } from '@/ui/DataState';
import { ProfilePageView } from '@/features/pages/components/ProfilePageView';

export const metadata: Metadata = { title: 'Profile' };

export default function ProfilePage() {
  return (
    <Container maxWidth="lg">
      {/* ProfilePageView reads the Strava connect result from the query string. */}
      <Suspense fallback={<LoadingState />}>
        <ProfilePageView />
      </Suspense>
    </Container>
  );
}
