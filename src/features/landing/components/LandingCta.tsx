import { Box, Card, Container, Stack, Typography } from '@mui/material';
import { LinkButton } from '@/ui/LinkButton';
import { site } from '@/config/site';
import { mintButtonSx, outlinedOnDarkSx } from '@/features/landing/styles';

/** Closing call to action. */
export function LandingCta() {
  return (
    <Box component="section" sx={{ py: { xs: 8, md: 10 } }}>
      <Container maxWidth="lg">
        <Card
          sx={{
            bgcolor: 'brand.forest',
            color: 'common.white',
            p: { xs: 4, md: 7 },
            textAlign: 'center',
            boxShadow: 'none',
          }}
        >
          <Typography variant="h2" sx={{ color: 'common.white', mb: 1.5 }}>
            Ready to Start Your Fitness Journey?
          </Typography>
          <Typography
            variant="h6"
            component="p"
            sx={{ color: 'brand.tint', fontWeight: 400, mb: 4, maxWidth: 560, mx: 'auto' }}
          >
            Create your free profile, log your first workout, or jump into a club challenge today.
          </Typography>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ justifyContent: 'center' }}
          >
            <LinkButton
              href={site.signInPath}
              variant="contained"
              size="large"
              sx={{ ...mintButtonSx, px: 5, py: 1.6 }}
            >
              Join {site.name}
            </LinkButton>
            <LinkButton
              href={site.exercisesPath}
              variant="outlined"
              size="large"
              sx={{ ...outlinedOnDarkSx, px: 4, py: 1.6 }}
            >
              View Exercise Library
            </LinkButton>
          </Stack>
        </Card>
      </Container>
    </Box>
  );
}
