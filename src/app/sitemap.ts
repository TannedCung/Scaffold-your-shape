import type { MetadataRoute } from 'next';
import { paths, site } from '@/config/site';
import { siteUrl } from '@/lib/siteUrl';
import { listExerciseSlugs } from '@/features/exercises/server/repo';

// Lists exercises from the database, so render per request instead of at build time.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();
  const exercises = await listExerciseSlugs();

  return [
    { url: `${base}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    {
      url: `${base}${site.exercisesPath}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${base}${site.signInPath}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${base}${site.privacyPath}`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${base}${site.termsPath}`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    ...exercises.map(({ slug, updatedAt }) => ({
      url: `${base}${paths.exercise(slug)}`,
      lastModified: updatedAt ? new Date(updatedAt) : now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
