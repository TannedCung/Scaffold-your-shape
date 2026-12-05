/** Measurement units: one table for parsing, conversion and display. */

export type Dimension = 'distance' | 'time' | 'count' | 'energy';

interface UnitDef {
  dimension: Dimension;
  /** Multiplier to the dimension's base unit (meters, minutes, reps, calories). */
  toBase: number;
  /** Short label for display, e.g. "km". */
  short: string;
  aliases: string[];
}

export const UNITS = {
  kilometers: {
    dimension: 'distance',
    toBase: 1000,
    short: 'km',
    aliases: ['km', 'kilometer', 'kms'],
  },
  meters: {
    dimension: 'distance',
    toBase: 1,
    short: 'm',
    aliases: ['m', 'meter', 'metres', 'metre'],
  },
  miles: { dimension: 'distance', toBase: 1609.34, short: 'mi', aliases: ['mi', 'mile'] },
  feet: { dimension: 'distance', toBase: 0.3048, short: 'ft', aliases: ['ft', 'foot'] },
  yards: { dimension: 'distance', toBase: 0.9144, short: 'yd', aliases: ['yd', 'yard'] },
  minutes: { dimension: 'time', toBase: 1, short: 'min', aliases: ['min', 'mins', 'minute'] },
  hours: { dimension: 'time', toBase: 60, short: 'h', aliases: ['h', 'hr', 'hrs', 'hour'] },
  seconds: {
    dimension: 'time',
    toBase: 1 / 60,
    short: 's',
    aliases: ['s', 'sec', 'secs', 'second'],
  },
  reps: {
    dimension: 'count',
    toBase: 1,
    short: 'reps',
    aliases: ['rep', 'repetitions', 'times', 'count'],
  },
  calories: {
    dimension: 'energy',
    toBase: 1,
    short: 'cal',
    aliases: ['cal', 'kcal', 'calorie', 'kilocalories'],
  },
} as const satisfies Record<string, UnitDef>;

export type Unit = keyof typeof UNITS;

const ALIASES: Record<string, Unit> = Object.fromEntries(
  (Object.entries(UNITS) as [Unit, UnitDef][]).flatMap(([unit, def]) => [
    [unit, unit],
    ...def.aliases.map((a) => [a, unit]),
  ]),
);

/** Canonical unit for any spelling ("KM", "km", "Kilometers"), or null if unknown. */
export function parseUnit(raw: string | null | undefined): Unit | null {
  if (!raw) return null;
  return ALIASES[raw.trim().toLowerCase()] ?? null;
}

/** Converts between units of the same dimension; null when the dimensions differ or a unit is unknown. */
export function convert(value: number, from: string, to: string): number | null {
  const a = parseUnit(from);
  const b = parseUnit(to);
  if (!a || !b || UNITS[a].dimension !== UNITS[b].dimension) return null;
  return (value * UNITS[a].toBase) / UNITS[b].toBase;
}

export function unitLabel(unit: string): string {
  const parsed = parseUnit(unit);
  return parsed ? UNITS[parsed].short : unit;
}

export function dimensionOf(unit: string): Dimension | null {
  const parsed = parseUnit(unit);
  return parsed ? UNITS[parsed].dimension : null;
}

export function unitsOfDimension(dimension: Dimension): Unit[] {
  return (Object.keys(UNITS) as Unit[]).filter((u) => UNITS[u].dimension === dimension);
}
