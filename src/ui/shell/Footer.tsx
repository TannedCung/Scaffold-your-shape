import { Box, Container, Typography } from '@mui/material';
import Image from 'next/image';
import { copyrightLine } from '@/config/site';

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{ py: 3, mt: 'auto', bgcolor: 'brand.well', borderTop: 1, borderColor: 'divider' }}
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
        {/* Strava API terms require this attribution wherever Strava data is shown. */}
        <Image
          src="/api_logo_pwrdBy_strava_stack_orange.svg"
          alt="Powered by Strava"
          width={120}
          height={36}
        />
      </Container>
    </Box>
  );
}
