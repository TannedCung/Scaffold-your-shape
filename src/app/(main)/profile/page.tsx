import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Container } from '@mui/material';
import { LoadingState } from '@/ui/DataState';
import { ProfileView } from '@/features/dashboard/components/profile/ProfileView';

export const metadata: Metadata = { title: 'Profile' };

export default function ProfilePage() {
  return (
    <Container maxWidth="lg">
      {/* ProfileView reads the Strava connect result from the query string. */}
      <Suspense fallback={<LoadingState />}>
        <ProfileView />
      </Suspense>
    </Container>
  );
}
