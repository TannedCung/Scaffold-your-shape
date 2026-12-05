'use client';

import type { ReactNode } from 'react';
import { Container, Grid } from '@mui/material';
import { MotionBox, fadeInUp, stagger } from '@/ui/motion';

/** Page container for detail pages: header, then content with an optional sticky sidebar. */
export function DetailPageLayout({
  children,
  maxWidth = 'xl',
}: {
  children: ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  return (
    <Container maxWidth={maxWidth} sx={{ py: 4, px: { xs: 2, sm: 3 } }}>
      <MotionBox variants={stagger} initial="hidden" animate="visible">
        {children}
      </MotionBox>
    </Container>
  );
}

export function DetailPageHeader({ children }: { children: ReactNode }) {
  return (
    <MotionBox
      variants={fadeInUp}
      sx={{ position: 'relative', mb: 4, borderRadius: 3, overflow: 'hidden' }}
    >
      {children}
    </MotionBox>
  );
}

export function DetailPageContent({
  children,
  sidebar,
}: {
  children: ReactNode;
  sidebar?: ReactNode;
}) {
  if (!sidebar) return <MotionBox variants={fadeInUp}>{children}</MotionBox>;
  return (
    <Grid container spacing={4}>
      <Grid size={{ xs: 12, lg: 8 }}>
        <MotionBox variants={fadeInUp}>{children}</MotionBox>
      </Grid>
      <Grid size={{ xs: 12, lg: 4 }}>
        <MotionBox variants={fadeInUp} sx={{ position: { lg: 'sticky' }, top: { lg: 24 } }}>
          {sidebar}
        </MotionBox>
      </Grid>
    </Grid>
  );
}
