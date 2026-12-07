import type { MetadataRoute } from 'next';
import { NAV_ITEMS, PUBLIC_PAGES, isPublicPath } from '@/config/site';
import { siteUrl } from '@/lib/siteUrl';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: PUBLIC_PAGES,
        disallow: [
          '/api/',
          ...NAV_ITEMS.map((item) => item.href).filter((href) => !isPublicPath(href)),
        ],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
