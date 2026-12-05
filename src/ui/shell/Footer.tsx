'use client';

import { Box, Container, Divider, Stack, Typography } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';
import { FOOTER_LINKS, copyrightLine } from '@/config/site';

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{ py: 4, mt: 'auto', bgcolor: 'brand.well', borderTop: 1, borderColor: 'divider' }}
    >
      <Container
        maxWidth="lg"
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {copyrightLine()}
        </Typography>
        <Stack direction="row" spacing={3} divider={<Divider orientation="vertical" flexItem />}>
          {FOOTER_LINKS.map((link) => (
            <Typography
              key={link.href}
              component={Link}
              href={link.href}
              variant="body2"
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
        {/* Strava API terms require this attribution wherever Strava data is shown. */}
        <Image
          src="/api_logo_pwrdBy_strava_stack_orange.svg"
          alt="Powered by Strava"
          width={110}
          height={32}
        />
      </Container>
    </Box>
  );
}
