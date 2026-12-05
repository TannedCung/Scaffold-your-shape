import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { NextAuthProvider } from '@/contexts/AuthProvider';
import ThemeRegistry from '@/contexts/ThemeRegistry';
import { SnackbarProvider } from '@/contexts/SnackbarProvider';

const bodyFont = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const displayFont = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const siteUrl =
  process.env.NEXT_PUBLIC_BASE_URL ||
  process.env.NEXTAUTH_URL ||
  'https://tannedandmiked.tannedcung.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Scaffold Your Shape — Track Workouts, Clubs & Fitness Challenges',
    template: '%s | Scaffold Your Shape',
  },
  description:
    'Log indoor exercises and outdoor activities, visualize target muscles in 3D, sync with Strava, and compete with friends in clubs and fitness challenges.',
  keywords: [
    'fitness tracker',
    'workout log',
    'running club',
    'fitness challenges',
    'Strava sync',
    '3D muscle anatomy',
    'Scaffold Your Shape',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'Scaffold Your Shape',
    title: 'Scaffold Your Shape — Track Workouts, Clubs & Fitness Challenges',
    description:
      'Log indoor exercises and outdoor activities, visualize target muscles in 3D, sync with Strava, and compete in clubs and challenges.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Scaffold Your Shape — Track Workouts, Clubs & Fitness Challenges',
    description:
      'Log indoor exercises and outdoor activities, visualize target muscles in 3D, sync with Strava, and compete in clubs and challenges.',
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: '/logo.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bodyFont.variable} ${displayFont.variable}`}>
      <body className="antialiased">
        <ThemeRegistry>
          <SnackbarProvider>
            <NextAuthProvider>{children}</NextAuthProvider>
          </SnackbarProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
