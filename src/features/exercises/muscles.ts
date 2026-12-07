/**
 * The one muscle vocabulary: the names stored in `exercises.muscle_groups`
 * (see db/migrations/20250930171102_update_muscle_groups_detailed.sql), the filter groups
 * they belong to, and the regions of the 3D model they light up.
 */

export const MUSCLE_GROUPS = [
  { id: 'chest', label: 'Chest' },
  { id: 'back', label: 'Back' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'arms', label: 'Arms' },
  { id: 'core', label: 'Core' },
  { id: 'legs', label: 'Legs' },
  { id: 'full-body', label: 'Full Body' },
] as const;

export type MuscleGroupId = (typeof MUSCLE_GROUPS)[number]['id'];
export const MUSCLE_GROUP_IDS = MUSCLE_GROUPS.map((g) => g.id) as [
  MuscleGroupId,
  ...MuscleGroupId[],
];

/** Separately highlightable meshes, keyed to node names in public/models/human-anatomy.glb. */
export const MODEL_REGIONS = {
  upperChest: 'Upper_chest',
  midChest: 'Middle_chest',
  lowerChest: 'Lower_chest',
  upperTraps: 'Upper_trapezius',
  midTraps: 'Middle_trapezius',
  lowerTraps: 'Lower_trapezius',
  rhomboids: 'Rhomboids',
} as const;

export type ModelRegion = keyof typeof MODEL_REGIONS;

const CHEST: ModelRegion[] = ['upperChest', 'midChest', 'lowerChest'];
const TRAPS: ModelRegion[] = ['upperTraps', 'midTraps', 'lowerTraps'];

interface MuscleDef {
  label: string;
  groups: MuscleGroupId[];
  regions?: ModelRegion[];
}

const MUSCLES: Record<string, MuscleDef> = {
  chest: { label: 'Chest', groups: ['chest'], regions: CHEST },
  'upper-chest': { label: 'Upper Chest', groups: ['chest'], regions: ['upperChest'] },
  'mid-chest': { label: 'Mid Chest', groups: ['chest'], regions: ['midChest'] },
  'lower-chest': { label: 'Lower Chest', groups: ['chest'], regions: ['lowerChest'] },
  'serratus-anterior': { label: 'Serratus Anterior', groups: ['chest', 'core'] },

  back: { label: 'Back', groups: ['back'], regions: [...TRAPS, 'rhomboids'] },
  'upper-back': {
    label: 'Upper Back',
    groups: ['back'],
    regions: ['upperTraps', 'midTraps', 'rhomboids'],
  },
  trapezius: { label: 'Trapezius', groups: ['back'], regions: TRAPS },
  rhomboids: { label: 'Rhomboids', groups: ['back'], regions: ['rhomboids'] },
  lats: { label: 'Lats', groups: ['back'] },
  'lower-back': { label: 'Lower Back', groups: ['back'] },
  'erector-spinae': { label: 'Erector Spinae', groups: ['back'] },
  'teres-major': { label: 'Teres Major', groups: ['back'] },
  'teres-minor': { label: 'Teres Minor', groups: ['back'] },

  shoulders: { label: 'Shoulders', groups: ['shoulders'] },
  'anterior-deltoid': { label: 'Anterior Deltoid', groups: ['shoulders'] },
  'lateral-deltoid': { label: 'Lateral Deltoid', groups: ['shoulders'] },
  'posterior-deltoid': { label: 'Posterior Deltoid', groups: ['shoulders'] },

  arms: { label: 'Arms', groups: ['arms'] },
  biceps: { label: 'Biceps', groups: ['arms'] },
  'biceps-long-head': { label: 'Biceps (Long Head)', groups: ['arms'] },
  'biceps-short-head': { label: 'Biceps (Short Head)', groups: ['arms'] },
  brachialis: { label: 'Brachialis', groups: ['arms'] },
  triceps: { label: 'Triceps', groups: ['arms'] },
  'triceps-long-head': { label: 'Triceps (Long Head)', groups: ['arms'] },
  'triceps-lateral-head': { label: 'Triceps (Lateral Head)', groups: ['arms'] },
  'triceps-medial-head': { label: 'Triceps (Medial Head)', groups: ['arms'] },
  forearms: { label: 'Forearms', groups: ['arms'] },
  'forearm-flexors': { label: 'Forearm Flexors', groups: ['arms'] },
  'forearm-extensors': { label: 'Forearm Extensors', groups: ['arms'] },

  core: { label: 'Core', groups: ['core'] },
  abs: { label: 'Abs', groups: ['core'] },
  'rectus-abdominis': { label: 'Rectus Abdominis', groups: ['core'] },
  obliques: { label: 'Obliques', groups: ['core'] },
  'transverse-abdominis': { label: 'Transverse Abdominis', groups: ['core'] },

  legs: { label: 'Legs', groups: ['legs'] },
  quadriceps: { label: 'Quadriceps', groups: ['legs'] },
  'rectus-femoris': { label: 'Rectus Femoris', groups: ['legs'] },
  'vastus-lateralis': { label: 'Vastus Lateralis', groups: ['legs'] },
  'vastus-medialis': { label: 'Vastus Medialis', groups: ['legs'] },
  'vastus-intermedius': { label: 'Vastus Intermedius', groups: ['legs'] },
  hamstrings: { label: 'Hamstrings', groups: ['legs'] },
  'biceps-femoris': { label: 'Biceps Femoris', groups: ['legs'] },
  semitendinosus: { label: 'Semitendinosus', groups: ['legs'] },
  semimembranosus: { label: 'Semimembranosus', groups: ['legs'] },
  glutes: { label: 'Glutes', groups: ['legs'] },
  'gluteus-maximus': { label: 'Gluteus Maximus', groups: ['legs'] },
  'gluteus-medius': { label: 'Gluteus Medius', groups: ['legs'] },
  'gluteus-minimus': { label: 'Gluteus Minimus', groups: ['legs'] },
  calves: { label: 'Calves', groups: ['legs'] },
  gastrocnemius: { label: 'Gastrocnemius', groups: ['legs'] },
  soleus: { label: 'Soleus', groups: ['legs'] },
  'hip-flexors': { label: 'Hip Flexors', groups: ['legs'] },

  'full-body': {
    label: 'Full Body',
    groups: ['full-body'],
    regions: [...CHEST, ...TRAPS, 'rhomboids'],
  },
  cardiovascular: { label: 'Cardiovascular', groups: ['full-body'], regions: CHEST },
};

const normalize = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-');

/** "dumbbell-bench" → "Dumbbell Bench". */
export const humanize = (name: string) =>
  normalize(name)
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

/** "biceps-femoris" → "Biceps Femoris"; unknown names are humanized. */
export function muscleLabel(name: string): string {
  return MUSCLES[normalize(name)]?.label ?? humanize(name);
}

/** Every stored muscle name that belongs to one of `groups` (for SQL array overlap). */
export function musclesInGroups(groups: readonly MuscleGroupId[]): string[] {
  return Object.entries(MUSCLES)
    .filter(([, def]) => def.groups.some((g) => groups.includes(g)))
    .map(([name]) => name);
}

/** Model regions to highlight for an exercise's muscles. */
export function modelRegionsFor(muscles: readonly string[]): Set<ModelRegion> {
  return new Set(muscles.flatMap((m) => MUSCLES[normalize(m)]?.regions ?? []));
}
