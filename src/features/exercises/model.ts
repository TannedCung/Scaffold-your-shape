import { z } from 'zod';
import { MUSCLE_GROUP_IDS } from './muscles';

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

/** Query of GET /api/exercises. */
export const ExerciseFilters = z.object({
  type: z.enum(EXERCISE_TYPES).optional(),
  difficulty: z.enum(EXERCISE_DIFFICULTIES).optional(),
  /** Comma-separated muscle group ids; matches exercises hitting any of them. */
  muscle: z
    .string()
    .transform((value) => value.split(',').filter(Boolean))
    .pipe(z.array(z.enum(MUSCLE_GROUP_IDS)))
    .optional(),
  search: z.string().trim().max(100).optional(),
});
export type ExerciseFilters = z.output<typeof ExerciseFilters>;
