import type { Metadata } from 'next';
import { Box, Button, Card, CardContent, Container, Typography } from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms and conditions for using Scaffold Your Shape.',
};

export default function TermsPage() {
  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 6 }}>
      <Container maxWidth="md">
        <Link href="/" style={{ textDecoration: 'none' }}>
          <Button
            startIcon={<ArrowBackIcon />}
            size="small"
            sx={{ mb: 3, color: 'text.secondary' }}
          >
            Back to Home
          </Button>
        </Link>
        <Card>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="h2" component="h1" sx={{ mb: 1 }}>
              Terms of Service
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Effective date: December 2026
            </Typography>

            <Typography variant="h5" sx={{ mb: 1 }}>
              1. Acceptable Use
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
              Scaffold Your Shape provides fitness tracking, exercise guides, clubs, and community
              challenges. You agree to submit accurate activity logs, treat fellow club and
              challenge participants respectfully, and keep your account credentials secure.
            </Typography>

            <Typography variant="h5" sx={{ mb: 1 }}>
              2. Health Disclaimer
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
              Exercise guides and assistant suggestions are provided for informational purposes only
              and are not medical advice. Always consult a qualified professional before starting a
              new training program.
            </Typography>

            <Typography variant="h5" sx={{ mb: 1 }}>
              3. Open Source License
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              Scaffold Your Shape is open-source software licensed under the AGPL-3.0 License and
              provided &ldquo;as is&rdquo; without warranties of any kind.
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
