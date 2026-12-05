import 'server-only';
import { db, sql, type Sql } from '@/lib/db';
import type { Exercise, ExerciseFilters, ExerciseList } from '../model';
import { musclesInGroups } from '../muscles';

interface ExerciseRow {
  id: string;
  name: string;
  slug: string;
  type: Exercise['type'];
  category: string;
  difficulty: Exercise['difficulty'];
  muscle_groups: string[];
  equipment_required: string[];
  description: string | null;
  instructions: string[];
  tips: string[] | null;
  common_mistakes: string[] | null;
  variations: string[] | null;
  image_url: string | null;
  youtube_url: string | null;
  default_sets: number | null;
  default_reps: number | null;
  default_duration: number | null;
  calories_per_minute: number | null;
  is_featured: boolean | null;
}

const COLUMNS = sql.raw(`id, name, slug, type, category, difficulty, muscle_groups,
  equipment_required, description, instructions, tips, common_mistakes, variations,
  image_url, youtube_url, default_sets, default_reps, default_duration, calories_per_minute,
  is_featured`);

const YOUTUBE_ID = /(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([\w-]{11})(?:[#&?]|$)/;

function toExercise(row: ExerciseRow): Exercise {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    type: row.type,
    category: row.category,
    difficulty: row.difficulty,
    muscleGroups: row.muscle_groups,
    equipmentRequired: row.equipment_required,
    description: row.description,
    instructions: row.instructions,
    tips: row.tips ?? [],
    commonMistakes: row.common_mistakes ?? [],
    variations: row.variations ?? [],
    imageUrl: row.image_url,
    youtubeVideoId: row.youtube_url?.match(YOUTUBE_ID)?.[1] ?? null,
    defaultSets: row.default_sets,
    defaultReps: row.default_reps,
    defaultDuration: row.default_duration,
    caloriesPerMinute: row.calories_per_minute,
    isFeatured: row.is_featured ?? false,
  };
}

const escapeLike = (text: string) => text.replace(/[\\%_]/g, '\\$&');

/** The library shows at most this many matches. */
const MAX_RESULTS = 100;

export async function listExercises(filters: ExerciseFilters): Promise<ExerciseList> {
  const where: Sql[] = [sql`is_published`];
  if (filters.type) where.push(sql`type = ${filters.type}`);
  if (filters.difficulty) where.push(sql`difficulty = ${filters.difficulty}`);
  if (filters.muscle?.length) {
    where.push(sql`muscle_groups && ${musclesInGroups(filters.muscle)}::text[]`);
  }
  if (filters.search) {
    const pattern = `%${escapeLike(filters.search)}%`;
    where.push(sql`(name ILIKE ${pattern} OR description ILIKE ${pattern})`);
  }

  const rows = await db.query<ExerciseRow & { total: number }>(sql`
    SELECT ${COLUMNS}, count(*) OVER () AS total
    FROM exercises
    WHERE ${sql.join(where, sql` AND `)}
    ORDER BY name
    LIMIT ${MAX_RESULTS}`);
  return { items: rows.map(toExercise), total: rows[0]?.total ?? 0 };
}

/**
 * Counts a page view and returns the exercise in one atomic statement. The updated_at trigger
 * ignores view-count-only updates (migration 20261205000300), so views do not change `updatedAt`.
 */
export async function recordExerciseView(slug: string): Promise<Exercise | null> {
  const row = await db.queryOne<ExerciseRow>(sql`
    UPDATE exercises SET view_count = coalesce(view_count, 0) + 1
    WHERE slug = ${slug} AND is_published
    RETURNING ${COLUMNS}`);
  return row && toExercise(row);
}

/** Every published exercise's slug and last change, for the sitemap. */
export async function listExerciseSlugs(): Promise<{ slug: string; updatedAt: string | null }[]> {
  const rows = await db.query<{ slug: string; updated_at: string | null }>(
    sql`SELECT slug, updated_at FROM exercises WHERE is_published ORDER BY slug`,
  );
  return rows.map((r) => ({ slug: r.slug, updatedAt: r.updated_at }));
}
