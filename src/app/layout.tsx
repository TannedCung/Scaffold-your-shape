import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inter, Space_Grotesk } from 'next/font/google';
import { NextAuthProvider } from '@/contexts/AuthProvider';
import ThemeRegistry from '@/ui/theme/ThemeRegistry';
import { SnackbarProvider } from '@/contexts/SnackbarProvider';
import { QueryProvider } from '@/lib/queryClient';
import { site } from '@/config/site';

const bodyFont = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const displayFont = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

// The favicon comes from the `app/icon.ico` file convention.
export const metadata: Metadata = {
  title: `${site.name} - ${site.tagline}`,
  description: site.description,
  keywords: [...site.keywords],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${bodyFont.variable} ${displayFont.variable}`}>
      <body>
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
