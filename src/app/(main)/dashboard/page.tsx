import type { Metadata } from 'next';
import { Box, Container, Typography } from '@mui/material';
import { DashboardView } from '@/features/dashboard/components/DashboardView';

export const metadata: Metadata = { title: 'Dashboard' };

export default function DashboardPage() {
  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h2" component="h1" sx={{ mb: 1 }}>
          Dashboard
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          Welcome back! Here&apos;s an overview of your fitness journey.
        </Typography>
      </Box>
      <DashboardView />
    </Container>
  );
}
