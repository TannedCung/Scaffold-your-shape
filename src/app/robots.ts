import type { MetadataRoute } from 'next';
import { PROTECTED_PREFIXES, PUBLIC_PAGES } from '@/config/site';
import { siteUrl } from '@/lib/siteUrl';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: PUBLIC_PAGES,
        disallow: ['/api/', ...PROTECTED_PREFIXES],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
