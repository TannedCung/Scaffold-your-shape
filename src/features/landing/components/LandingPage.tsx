import { Box } from '@mui/material';
import { site } from '@/config/site';
import Footer from '@/ui/shell/Footer';
import { FeatureGrid } from '@/features/landing/components/FeatureGrid';
import { HowItWorks } from '@/features/landing/components/HowItWorks';
import { LandingCta } from '@/features/landing/components/LandingCta';
import { LandingHero } from '@/features/landing/components/LandingHero';
import { LandingNav } from '@/features/landing/components/LandingNav';

/** schema.org description of the app for search engines. */
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: site.name,
  applicationCategory: 'HealthApplication',
  operatingSystem: 'Web',
  description:
    'Log indoor exercises and outdoor activities, explore interactive 3D muscle targeting, sync Strava activities, and compete in clubs and fitness challenges.',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

/** The public marketing page at `/`. */
export function LandingPage() {
  return (
    <Box
      sx={{
        bgcolor: 'background.default',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingNav />
      <Box component="main" sx={{ flexGrow: 1 }}>
        <LandingHero />
        <FeatureGrid />
        <HowItWorks />
        <LandingCta />
      </Box>
      <Footer />
    </Box>
  );
}
