import type { MetadataRoute } from 'next';
import { db } from '@/lib/db';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ||
    process.env.NEXTAUTH_URL ||
    'https://tannedandmiked.tannedcung.com';

  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    {
      url: `${baseUrl}/workouts/exercises`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    { url: `${baseUrl}/sign-in`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  if (!process.env.DATABASE_URL) {
    return staticRoutes;
  }

  try {
    const { data: exercises } = await db.from('exercises').select('slug, updated_at');
    const exerciseRoutes: MetadataRoute.Sitemap = (exercises || []).map((ex) => ({
      url: `${baseUrl}/workouts/exercises/${ex.slug}`,
      lastModified: ex.updated_at ? new Date(ex.updated_at) : now,
      changeFrequency: 'monthly',
      priority: 0.7,
    }));
    return [...staticRoutes, ...exerciseRoutes];
  } catch {
    return staticRoutes;
  }
}
