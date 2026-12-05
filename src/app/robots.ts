import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ||
    process.env.NEXTAUTH_URL ||
    'https://tannedandmiked.tannedcung.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/sign-in', '/workouts/exercises', '/privacy', '/terms'],
        disallow: ['/api/', '/dashboard', '/profile'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
