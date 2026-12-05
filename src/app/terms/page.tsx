import type { Metadata } from 'next';
import { site } from '@/config/site';
import { LegalPage } from '@/ui/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: `Terms and conditions for using ${site.name}.`,
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      effectiveDate="December 2026"
      sections={[
        {
          heading: 'Acceptable Use',
          body: `${site.name} provides fitness tracking, exercise guides, clubs, and community challenges. You agree to submit accurate activity logs, treat fellow club and challenge participants respectfully, and keep your account credentials secure.`,
        },
        {
          heading: 'Health Disclaimer',
          body: 'Exercise guides and assistant suggestions are provided for informational purposes only and are not medical advice. Always consult a qualified professional before starting a new training program.',
        },
        {
          heading: 'Open Source License',
          body: `${site.name} is open-source software licensed under the AGPL-3.0 License and provided “as is” without warranties of any kind.`,
        },
      ]}
    />
  );
}
