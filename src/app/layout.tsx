import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { NextAuthProvider } from '@/contexts/AuthProvider';
import ThemeRegistry from '@/contexts/ThemeRegistry';
import { SnackbarProvider } from '@/contexts/SnackbarProvider';
import { QueryProvider } from '@/lib/queryClient';

const bodyFont = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const displayFont = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Scaffold Your Shape - Track Your Fitness Journey',
  description:
    'Track your workouts, join fitness challenges and connect with other fitness enthusiasts',
  keywords: ['fitness tracker', 'workout', 'exercise', 'challenge', 'fitness community'],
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
      <head>
        <link rel="icon" href="/logo.ico" type="image/png" />
      </head>
      <body className="antialiased">
        <ThemeRegistry>
          <SnackbarProvider>
            <NextAuthProvider>
              <QueryProvider>{children}</QueryProvider>
            </NextAuthProvider>
          </SnackbarProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
