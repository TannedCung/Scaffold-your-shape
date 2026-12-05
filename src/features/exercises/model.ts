import { z } from 'zod';
import { MUSCLE_GROUP_IDS, type MuscleGroupId } from './muscles';

/** Mirror the CHECK constraints on `exercises.type` / `exercises.difficulty`. */
export const EXERCISE_TYPES = ['cardio', 'strength', 'flexibility'] as const;
export const EXERCISE_DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;

export type ExerciseType = (typeof EXERCISE_TYPES)[number];
export type ExerciseDifficulty = (typeof EXERCISE_DIFFICULTIES)[number];

export interface Exercise {
  id: string;
  name: string;
  slug: string;
  type: ExerciseType;
  category: string;
  difficulty: ExerciseDifficulty;
  /** Names from the muscle vocabulary (`muscles.ts`). */
  muscleGroups: string[];
  equipmentRequired: string[];
  description: string | null;
  instructions: string[];
  benefits: string[];
  tips: string[];
  commonMistakes: string[];
  variations: string[];
  imageUrl: string | null;
  youtubeVideoId: string | null;
  defaultSets: number | null;
  defaultReps: number | null;
  /** Seconds. */
  defaultDuration: number | null;
  caloriesPerMinute: number | null;
  isFeatured: boolean;
}

export interface ExerciseList {
  items: Exercise[];
  total: number;
}

export const MAX_EXERCISE_PAGE = 100;

export const ExerciseFilters = z.object({
  type: z.enum(EXERCISE_TYPES).optional(),
  difficulty: z.enum(EXERCISE_DIFFICULTIES).optional(),
  category: z.string().trim().min(1).max(50).optional(),
  /** Comma-separated muscle group ids; matches exercises hitting any of them. */
  muscle: z
    .string()
    .transform((value) => value.split(',').filter(Boolean))
    .pipe(z.array(z.enum(MUSCLE_GROUP_IDS)))
    .optional(),
  search: z.string().trim().max(100).optional(),
  featured: z.stringbool().optional(),
  limit: z.coerce.number().int().min(1).max(MAX_EXERCISE_PAGE).default(MAX_EXERCISE_PAGE),
  offset: z.coerce.number().int().min(0).default(0),
});
export type ExerciseFilters = z.output<typeof ExerciseFilters>;

/** What the client sends to GET /api/exercises. */
export interface ExerciseListQuery {
  type?: ExerciseType;
  difficulty?: ExerciseDifficulty;
  category?: string;
  muscle?: MuscleGroupId[];
  search?: string;
  featured?: boolean;
  limit?: number;
  offset?: number;
}

export const ExerciseSlugParams = z.object({ slug: z.string().min(1).max(200) });
