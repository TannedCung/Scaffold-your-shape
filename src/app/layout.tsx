import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inter, Space_Grotesk } from 'next/font/google';
import { NextAuthProvider } from '@/contexts/AuthProvider';
import ThemeRegistry from '@/ui/theme/ThemeRegistry';
import { SnackbarProvider } from '@/contexts/SnackbarProvider';
import { QueryProvider } from '@/lib/queryClient';
import { site } from '@/config/site';
import { siteUrl } from '@/lib/siteUrl';

const bodyFont = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const displayFont = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

// The favicon comes from the `app/icon.ico` file convention and the share image from `opengraph-image.tsx`.
export function generateMetadata(): Metadata {
  const url = siteUrl();
  return {
    metadataBase: new URL(url),
    title: { default: site.title, template: `%s | ${site.name}` },
    description: site.description,
    keywords: [...site.keywords],
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url,
      siteName: site.name,
      title: site.title,
      description: site.shareDescription,
    },
    twitter: {
      card: 'summary_large_image',
      title: site.title,
      description: site.shareDescription,
    },
    robots: { index: true, follow: true },
  };
}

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
