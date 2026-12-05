import { Box, Card, CardContent, Container, Typography } from '@mui/material';
import { BackButton } from './BackButton';

export interface LegalSection {
  heading: string;
  body: string;
}

/** A standalone policy page (privacy, terms): title, effective date and numbered sections. */
export function LegalPage({
  title,
  effectiveDate,
  sections,
}: {
  title: string;
  effectiveDate: string;
  sections: LegalSection[];
}) {
  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 6 }}>
      <Container maxWidth="md">
        <BackButton href="/" label="Back to Home" sx={{ mb: 3 }} />
        <Card>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="h2" component="h1" sx={{ mb: 1 }}>
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Effective date: {effectiveDate}
            </Typography>
            {sections.map((section, i) => (
              <Box
                component="section"
                key={section.heading}
                sx={{ mb: i < sections.length - 1 ? 3 : 0 }}
              >
                <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
                  {i + 1}. {section.heading}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                  {section.body}
                </Typography>
              </Box>
            ))}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
