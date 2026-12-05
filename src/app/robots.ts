import type { MetadataRoute } from 'next';
import { PUBLIC_PAGES } from '@/config/site';
import { siteUrl } from '@/lib/siteUrl';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: PUBLIC_PAGES,
        disallow: ['/api/', '/dashboard', '/profile'],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
