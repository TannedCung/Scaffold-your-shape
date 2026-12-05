import 'server-only';
import { Pool, types, type PoolClient } from '@neondatabase/serverless';
import { env } from '@/lib/env';

// NUMERIC/DECIMAL (1700) as numbers, BIGINT (20) as numbers when they fit.
types.setTypeParser(1700, (val: string) => parseFloat(val));
types.setTypeParser(20, (val: string) => {
  const parsed = Number(val);
  return Number.isSafeInteger(parsed) ? parsed : val;
});
// Timestamps as ISO strings so rows serialize the same way they are read.
// Postgres sends "2026-12-05 07:12:33.123+00"; JS needs "T", a full "+00:00" offset, and "Z" when none.
function toIso(val: string): string {
  let text = val.replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00');
  if (text.includes('T') && !/(Z|[+-]\d\d:\d\d)$/.test(text)) text += 'Z';
  return new Date(text).toISOString();
}
for (const oid of [1114, 1184]) types.setTypeParser(oid, toIso);
types.setTypeParser(1082, (val: string) => val);

/** A parameterized SQL statement built with the `sql` tag. */
export class Sql {
  constructor(
    readonly text: string,
    readonly values: unknown[],
  ) {}
}

type Fragment = Sql | { raw: string };

/**
 * Tagged template for parameterized SQL. Interpolated values become `$n` parameters;
 * interpolated `Sql` fragments are inlined with their parameters renumbered.
 */
export function sql(strings: TemplateStringsArray, ...args: unknown[]): Sql {
  let text = strings[0];
  const values: unknown[] = [];
  args.forEach((arg, i) => {
    if (arg instanceof Sql) {
      text += arg.text.replace(/\$(\d+)/g, (_, n: string) => `$${Number(n) + values.length}`);
      values.push(...arg.values);
    } else if (
      arg &&
      typeof arg === 'object' &&
      'raw' in arg &&
      typeof (arg as Fragment & { raw: unknown }).raw === 'string'
    ) {
      text += (arg as { raw: string }).raw;
    } else {
      values.push(arg);
      text += `$${values.length}`;
    }
    text += strings[i + 1];
  });
  return new Sql(text, values);
}

/** Joins fragments with a separator, e.g. `sql.join(conditions, sql` AND `)`. */
sql.join = (fragments: Sql[], separator: Sql = sql`, `): Sql =>
  fragments.reduce<Sql | null>((acc, f) => (acc ? sql`${acc}${separator}${f}` : f), null) ?? sql``;

/** An empty fragment, for optional clauses. */
sql.empty = new Sql('', []);

/** Inline trusted text (identifiers from code, never user input). */
sql.raw = (text: string): { raw: string } => ({ raw: text });

let pool: Pool | null = null;
function getPool(): Pool {
  pool ??= new Pool({ connectionString: env.DATABASE_URL });
  return pool;
}

type Queryable = Pool | PoolClient;

async function run<T>(client: Queryable, statement: Sql): Promise<T[]> {
  const result = await client.query(statement.text, statement.values);
  return result.rows as T[];
}

export interface Db {
  query<T>(statement: Sql): Promise<T[]>;
  /** First row, or null. */
  queryOne<T>(statement: Sql): Promise<T | null>;
  /** Exactly the first row; throws if there is none (e.g. `INSERT … RETURNING`). */
  one<T>(statement: Sql): Promise<T>;
}

function bind(client: () => Queryable): Db {
  return {
    query: <T>(statement: Sql) => run<T>(client(), statement),
    queryOne: async <T>(statement: Sql) => (await run<T>(client(), statement))[0] ?? null,
    one: async <T>(statement: Sql) => {
      const [row] = await run<T>(client(), statement);
      if (row === undefined)
        throw new Error(`Query returned no row: ${statement.text.slice(0, 60)}`);
      return row;
    },
  };
}

export const db: Db = bind(getPool);

/** Runs `fn` in a transaction; rolls back if it throws. */
export async function transaction<T>(fn: (tx: Db) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(bind(() => client));
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/** True if `error` is Postgres' unique violation (23505) on `constraint`. */
export function isUniqueViolation(error: unknown, constraint: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as { code?: unknown }).code === '23505' &&
    (error as { constraint?: unknown }).constraint === constraint
  );
}
