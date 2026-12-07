'use client';

import type { ReactNode } from 'react';
import { Container, Grid } from '@mui/material';
import { MotionBox, fadeInUp, stagger } from '@/ui/motion';

/** Animated detail page frame: breadcrumbs, a header, then content beside a sticky sidebar. */
export function DetailPageLayout({
  breadcrumbs,
  header,
  sidebar,
  children,
}: {
  breadcrumbs: ReactNode;
  header: ReactNode;
  sidebar: ReactNode;
  children: ReactNode;
}) {
  return (
    <Container maxWidth="xl" sx={{ py: 4, px: { xs: 2, sm: 3 } }}>
      <MotionBox variants={stagger} initial="hidden" animate="visible">
        {breadcrumbs}
        <MotionBox
          variants={fadeInUp}
          sx={{ position: 'relative', mb: 4, borderRadius: 3, overflow: 'hidden' }}
        >
          {header}
        </MotionBox>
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
      </MotionBox>
    </Container>
  );
}
