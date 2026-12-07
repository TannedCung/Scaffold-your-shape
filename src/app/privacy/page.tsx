import type { Metadata } from 'next';
import { site } from '@/config/site';
import { LegalPage } from '@/ui/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `How ${site.name} collects, uses, and protects your fitness data.`,
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      effectiveDate="December 2026"
      sections={[
        {
          heading: 'Data We Collect',
          body: `When you sign in with Google, we store your name, email address, and profile avatar to create your ${site.name} account. When you log workouts or connect Strava, we store your activity metrics, routes, club memberships, and challenge progress.`,
        },
        {
          heading: 'How We Use Your Data',
          body: 'Your fitness data is used solely to display your personal statistics, power club feeds and challenge leaderboards you choose to join, and synchronize connected third-party services such as Strava. We never sell your personal or health data.',
        },
        {
          heading: 'Connected Services & Deletion',
          body: 'You may disconnect Strava at any time from your Profile page or request deletion of your account and associated activities by contacting the repository maintainers on GitHub.',
        },
      ]}
    />
  );
}
