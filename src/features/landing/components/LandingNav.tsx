import { Box, Container, Stack, Typography } from '@mui/material';
import { FitnessCenter as WorkoutIcon } from '@mui/icons-material';
import { LinkButton } from '@/ui/LinkButton';
import { site } from '@/config/site';
import { iconBadgeSx, mintButtonSx, overlay } from '@/features/landing/styles';

const SECTION_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: '3D Exercise Guide', href: site.exercisesPath },
];

const navButtonSx = { color: 'brand.tint', '&:hover': { bgcolor: overlay.whiteHover } } as const;

/** Sticky top bar of the public landing page. */
export function LandingNav() {
  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 20,
        bgcolor: overlay.navBg,
        backdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${overlay.navBorder}`,
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 68,
            gap: 2,
          }}
        >
          <Box
            component="a"
            href="/"
            sx={{ display: 'flex', alignItems: 'center', gap: 1.25, textDecoration: 'none' }}
          >
            <Box sx={{ ...iconBadgeSx(36, 12), bgcolor: 'brand.mint', color: 'brand.forest' }}>
              <WorkoutIcon fontSize="small" />
            </Box>
            <Typography
              variant="h6"
              sx={{ color: 'common.white', fontWeight: 700, letterSpacing: '-0.01em' }}
            >
              {site.name}
            </Typography>
          </Box>

          <Stack
            direction="row"
            spacing={1}
            sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}
          >
            {SECTION_LINKS.map((link) => (
              <LinkButton key={link.href} href={link.href} sx={navButtonSx}>
                {link.label}
              </LinkButton>
            ))}
          </Stack>

          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <LinkButton
              href={site.signInPath}
              variant="text"
              sx={{
                color: 'common.white',
                display: { xs: 'none', sm: 'inline-flex' },
                '&:hover': { bgcolor: overlay.whiteHover },
              }}
            >
              Sign In
            </LinkButton>
            <LinkButton href={site.signInPath} variant="contained" sx={mintButtonSx}>
              Get Started
            </LinkButton>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
}
