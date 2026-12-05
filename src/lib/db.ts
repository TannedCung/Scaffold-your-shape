import { Pool, types } from '@neondatabase/serverless';
import type {
  ActivityDb,
  ActivityPointConversion,
  ChallengeDb,
  ChallengeParticipantDb,
  ChallengePointConversion,
  ClubDb,
  ClubMemberDb,
  ClubPointConversion,
  ExerciseDb,
  MapDb,
  ProfileDb,
  SegmentationDb,
} from '@/types';

// Parse PostgreSQL NUMERIC/DECIMAL (OID 1700) as JS numbers and BIGINT (OID 20) as safe integers
types.setTypeParser(1700, (val: string) => parseFloat(val));
types.setTypeParser(20, (val: string) => {
  const parsed = Number(val);
  return Number.isSafeInteger(parsed) ? parsed : val;
});

let sharedPool: Pool | null = null;

export function getPool(): Pool {
  if (!sharedPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is not configured');
    }
    sharedPool = new Pool({ connectionString });
  }
  return sharedPool;
}

export async function executeRawSql(sqlText: string, params: unknown[] = []): Promise<unknown[]> {
  const pool = getPool();
  const result = await pool.query(sqlText, params);
  return normalizeValue(result.rows) as unknown[];
}

function normalizeValue(value: unknown): unknown {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (Array.isArray(value)) {
    return value.map(normalizeValue);
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = normalizeValue(v);
    }
    return out;
  }
  return value;
}

export interface DbError {
  message: string;
  code?: string;
  details?: string;
}

export interface DbResult<T> {
  data: T;
  error: DbError | null;
  count: number | null;
}

export interface JoinedProfileSummary {
  id: string;
  name: string;
  email?: string;
  avatar_url?: string | null;
}

export interface ProfileRow extends ProfileDb {
  role?: string;
}

export interface ActivityRow extends ActivityDb {
  profiles?: JoinedProfileSummary | null;
  maps?: MapDb[];
  segmentations?: SegmentationDb[];
}

export interface ClubRow extends ClubDb {
  profiles?: JoinedProfileSummary | null;
}

export interface ClubMemberRow extends ClubMemberDb {
  profiles?: JoinedProfileSummary | null;
  clubs?: ClubDb | null;
}

export interface ChallengeRow extends ChallengeDb {
  club?: Pick<ClubDb, 'id' | 'name'> | null;
  clubs?: Pick<ClubDb, 'name' | 'image_url'> | null;
  profiles?: JoinedProfileSummary | null;
}

export interface ChallengeParticipantRow extends Omit<
  ChallengeParticipantDb,
  'last_activity_date' | 'rank' | 'notes'
> {
  last_activity_date: string | null;
  rank: number | null;
  notes: string | null;
  profiles?: JoinedProfileSummary | null;
  challenges?: ChallengeDb | null;
}

export interface ActivityReactionRow {
  id: string;
  activity_id: string;
  user_id: string;
  reaction_type: string;
  created_at: string;
  updated_at: string;
  profiles?: JoinedProfileSummary | null;
}

export interface ActivityCommentRow {
  id: string;
  activity_id: string;
  user_id: string;
  content: string;
  parent_comment_id: string | null;
  created_at: string;
  updated_at: string;
  profiles?: JoinedProfileSummary | null;
}

export interface ActivityShareRow {
  id: string;
  activity_id: string;
  user_id: string;
  share_type: string;
  platform: string | null;
  created_at: string;
}

export interface ChallengeLeaderboardViewRow {
  challenge_id: string;
  user_id: string;
  user_name: string | null;
  avatar_url: string | null;
  current_value: number;
  progress_percentage: number;
  completed: boolean;
  completed_at: string | null;
  joined_at: string;
  last_activity_date: string | null;
  notes?: string | null;
  rank: number;
}

export interface TableRowMap {
  profiles: ProfileRow;
  activities: ActivityRow;
  clubs: ClubRow;
  club_members: ClubMemberRow;
  challenges: ChallengeRow;
  challenge_participants: ChallengeParticipantRow;
  challenge_leaderboard: ChallengeLeaderboardViewRow;
  exercises: ExerciseDb;
  maps: MapDb;
  segmentations: SegmentationDb;
  activity_point_conversion: ActivityPointConversion & {
    id?: string;
    created_at?: string;
    updated_at?: string;
  };
  club_activity_point_conversion: ClubPointConversion & {
    id?: string;
    created_at?: string;
    updated_at?: string;
  };
  challenge_activity_point_conversion: ChallengePointConversion & {
    id?: string;
    created_at?: string;
    updated_at?: string;
  };
  activity_reactions: ActivityReactionRow;
  activity_comments: ActivityCommentRow;
  activity_shares: ActivityShareRow;
}

export type TableName = keyof TableRowMap;

const IDENTIFIER_RE = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

function quoteIdent(ident: string): string {
  const trimmed = ident.trim();
  if (!IDENTIFIER_RE.test(trimmed)) {
    throw new Error(`Unsafe SQL identifier: ${ident}`);
  }
  return `"${trimmed}"`;
}

interface RelationConfig {
  kind: 'many-to-one' | 'one-to-many';
  targetTable: string;
  localColumn: string;
  foreignColumn: string;
}

function resolveRelation(
  sourceTable: string,
  targetSpec: string,
  hint: string | null,
): RelationConfig {
  if (targetSpec === 'maps') {
    return {
      kind: 'one-to-many',
      targetTable: 'maps',
      localColumn: 'id',
      foreignColumn: 'activity_id',
    };
  }
  if (targetSpec === 'segmentations') {
    return {
      kind: 'one-to-many',
      targetTable: 'segmentations',
      localColumn: 'id',
      foreignColumn: 'activity_id',
    };
  }
  if (targetSpec === 'profiles' || targetSpec === 'user_id') {
    const localColumn =
      hint === 'challenges_creator_id_fkey' ||
      (sourceTable === 'challenges' && targetSpec === 'profiles') ||
      (sourceTable === 'clubs' && targetSpec === 'profiles')
        ? 'creator_id'
        : 'user_id';
    return {
      kind: 'many-to-one',
      targetTable: 'profiles',
      localColumn,
      foreignColumn: 'id',
    };
  }
  if (targetSpec === 'clubs' || targetSpec === 'club_id') {
    return {
      kind: 'many-to-one',
      targetTable: 'clubs',
      localColumn: 'club_id',
      foreignColumn: 'id',
    };
  }
  if (targetSpec === 'challenges' || targetSpec === 'challenge_id') {
    return {
      kind: 'many-to-one',
      targetTable: 'challenges',
      localColumn: 'challenge_id',
      foreignColumn: 'id',
    };
  }
  throw new Error(`Unsupported relation '${targetSpec}' on table '${sourceTable}'`);
}

interface ParsedSelect {
  selectExprs: string[];
  joinClauses: string[];
}

function splitTopLevelCommas(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of input) {
    if (ch === '(') {
      depth++;
      current += ch;
    } else if (ch === ')') {
      depth--;
      current += ch;
    } else if (ch === ',' && depth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseSelectClause(
  sourceTable: string,
  rawColumns: string,
  baseAlias: string,
): ParsedSelect {
  const tokens = splitTopLevelCommas(rawColumns.trim() || '*');
  const selectExprs: string[] = [];
  const joinClauses: string[] = [];
  let joinIndex = 0;

  for (const token of tokens) {
    const parenIdx = token.indexOf('(');
    if (parenIdx === -1) {
      if (token === '*') {
        selectExprs.push(`${baseAlias}.*`);
      } else {
        selectExprs.push(`${baseAlias}.${quoteIdent(token)}`);
      }
      continue;
    }

    const header = token.slice(0, parenIdx).trim();
    const closeIdx = token.lastIndexOf(')');
    const innerRaw = closeIdx > parenIdx ? token.slice(parenIdx + 1, closeIdx).trim() : '*';

    // Parse optional alias:target!hint
    let outputKey = header;
    let targetWithHint = header;
    const colonIdx = header.indexOf(':');
    if (colonIdx !== -1) {
      outputKey = header.slice(0, colonIdx).trim();
      targetWithHint = header.slice(colonIdx + 1).trim();
    }

    let targetName = targetWithHint;
    let hint: string | null = null;
    let isInner = false;
    const bangIdx = targetWithHint.indexOf('!');
    if (bangIdx !== -1) {
      targetName = targetWithHint.slice(0, bangIdx).trim();
      const bangSuffix = targetWithHint.slice(bangIdx + 1).trim();
      if (bangSuffix === 'inner') {
        isInner = true;
      } else {
        hint = bangSuffix;
      }
      if (colonIdx === -1) {
        outputKey = targetName;
      }
    }

    const rel = resolveRelation(sourceTable, targetName, hint);
    joinIndex++;
    const relAlias = `"r${joinIndex}"`;

    if (rel.kind === 'one-to-many') {
      const subCols = splitTopLevelCommas(innerRaw || '*');
      const rowExpr =
        subCols.length === 1 && subCols[0] === '*'
          ? `row_to_json(${relAlias})`
          : `json_build_object(${subCols
              .map((c) => `'${c.trim()}', ${relAlias}.${quoteIdent(c)}`)
              .join(', ')})`;
      selectExprs.push(
        `COALESCE((SELECT json_agg(${rowExpr}) FROM ${quoteIdent(rel.targetTable)} ${relAlias} WHERE ${relAlias}.${quoteIdent(rel.foreignColumn)} = ${baseAlias}.${quoteIdent(rel.localColumn)}), '[]'::json) AS ${quoteIdent(outputKey)}`,
      );
    } else {
      const joinKeyword = isInner ? 'INNER JOIN' : 'LEFT JOIN';
      joinClauses.push(
        `${joinKeyword} ${quoteIdent(rel.targetTable)} ${relAlias} ON ${baseAlias}.${quoteIdent(rel.localColumn)} = ${relAlias}.${quoteIdent(rel.foreignColumn)}`,
      );
      const subCols = splitTopLevelCommas(innerRaw || '*');
      const objExpr =
        subCols.length === 1 && subCols[0] === '*'
          ? `row_to_json(${relAlias})`
          : `json_build_object(${subCols
              .map((c) => `'${c.trim()}', ${relAlias}.${quoteIdent(c)}`)
              .join(', ')})`;
      selectExprs.push(
        `CASE WHEN ${relAlias}.${quoteIdent(rel.foreignColumn)} IS NULL THEN NULL ELSE ${objExpr} END AS ${quoteIdent(outputKey)}`,
      );
    }
  }

  if (selectExprs.length === 0) {
    selectExprs.push(`${baseAlias}.*`);
  }

  return { selectExprs, joinClauses };
}

type WhereClauseBuilder = (baseAlias: string, params: unknown[]) => string;

interface OrderSpec {
  column: string;
  ascending: boolean;
}

interface SelectOptions {
  count?: 'exact' | 'planned' | 'estimated';
  head?: boolean;
}

interface UpsertOptions {
  onConflict?: string;
  ignoreDuplicates?: boolean;
}

type OperationType = 'select' | 'insert' | 'update' | 'upsert' | 'delete';

class NeonQueryBuilder<TRow, TResult = TRow[]> implements PromiseLike<DbResult<TResult>> {
  private readonly table: string;
  private op: OperationType = 'select';
  private selectColumns = '*';
  private hasReturningSelect = false;
  private selectOptions: SelectOptions = {};
  private mutationPayload: Record<string, unknown>[] = [];
  private upsertOptions: UpsertOptions = {};
  private whereBuilders: WhereClauseBuilder[] = [];
  private orders: OrderSpec[] = [];
  private limitValue: number | null = null;
  private offsetValue: number | null = null;
  private cardinality: 'many' | 'single' | 'maybeSingle' = 'many';

  constructor(table: string) {
    this.table = table;
  }

  select(columns = '*', options?: SelectOptions): NeonQueryBuilder<TRow, TResult> {
    this.selectColumns = columns;
    if (options) {
      this.selectOptions = options;
    }
    if (this.op !== 'select') {
      this.hasReturningSelect = true;
    }
    return this;
  }

  insert(
    values:
      Partial<TRow> | Record<string, unknown> | Array<Partial<TRow> | Record<string, unknown>>,
  ): NeonQueryBuilder<TRow, TRow[]> {
    this.op = 'insert';
    this.mutationPayload = (Array.isArray(values) ? values : [values]) as Record<string, unknown>[];
    return this as unknown as NeonQueryBuilder<TRow, TRow[]>;
  }

  update(values: Partial<TRow> | Record<string, unknown>): NeonQueryBuilder<TRow, TRow[]> {
    this.op = 'update';
    this.mutationPayload = [values as Record<string, unknown>];
    return this as unknown as NeonQueryBuilder<TRow, TRow[]>;
  }

  upsert(
    values:
      Partial<TRow> | Record<string, unknown> | Array<Partial<TRow> | Record<string, unknown>>,
    options?: UpsertOptions,
  ): NeonQueryBuilder<TRow, TRow[]> {
    this.op = 'upsert';
    this.mutationPayload = (Array.isArray(values) ? values : [values]) as Record<string, unknown>[];
    this.upsertOptions = options || {};
    return this as unknown as NeonQueryBuilder<TRow, TRow[]>;
  }

  delete(): NeonQueryBuilder<TRow, TRow[]> {
    this.op = 'delete';
    return this as unknown as NeonQueryBuilder<TRow, TRow[]>;
  }

  eq(column: string, value: unknown): this {
    this.whereBuilders.push((alias, params) => {
      params.push(value);
      return `${alias}.${quoteIdent(column)} = $${params.length}`;
    });
    return this;
  }

  neq(column: string, value: unknown): this {
    this.whereBuilders.push((alias, params) => {
      params.push(value);
      return `${alias}.${quoteIdent(column)} <> $${params.length}`;
    });
    return this;
  }

  gt(column: string, value: unknown): this {
    this.whereBuilders.push((alias, params) => {
      params.push(value);
      return `${alias}.${quoteIdent(column)} > $${params.length}`;
    });
    return this;
  }

  gte(column: string, value: unknown): this {
    this.whereBuilders.push((alias, params) => {
      params.push(value);
      return `${alias}.${quoteIdent(column)} >= $${params.length}`;
    });
    return this;
  }

  lt(column: string, value: unknown): this {
    this.whereBuilders.push((alias, params) => {
      params.push(value);
      return `${alias}.${quoteIdent(column)} < $${params.length}`;
    });
    return this;
  }

  lte(column: string, value: unknown): this {
    this.whereBuilders.push((alias, params) => {
      params.push(value);
      return `${alias}.${quoteIdent(column)} <= $${params.length}`;
    });
    return this;
  }

  ilike(column: string, pattern: string): this {
    this.whereBuilders.push((alias, params) => {
      params.push(pattern);
      return `${alias}.${quoteIdent(column)} ILIKE $${params.length}`;
    });
    return this;
  }

  like(column: string, pattern: string): this {
    this.whereBuilders.push((alias, params) => {
      params.push(pattern);
      return `${alias}.${quoteIdent(column)} LIKE $${params.length}`;
    });
    return this;
  }

  in(column: string, values: readonly unknown[]): this {
    this.whereBuilders.push((alias, params) => {
      if (values.length === 0) {
        return 'FALSE';
      }
      const placeholders = values.map((v) => {
        params.push(v);
        return `$${params.length}`;
      });
      return `${alias}.${quoteIdent(column)} IN (${placeholders.join(', ')})`;
    });
    return this;
  }

  is(column: string, value: null | boolean): this {
    this.whereBuilders.push((alias) => {
      if (value === null) return `${alias}.${quoteIdent(column)} IS NULL`;
      if (value === true) return `${alias}.${quoteIdent(column)} IS TRUE`;
      return `${alias}.${quoteIdent(column)} IS FALSE`;
    });
    return this;
  }

  match(query: Record<string, unknown>): this {
    for (const [k, v] of Object.entries(query)) {
      this.eq(k, v);
    }
    return this;
  }

  or(filters: string): this {
    this.whereBuilders.push((alias, params) => {
      const clauses = splitTopLevelCommas(filters).map((part) => {
        const firstDot = part.indexOf('.');
        const secondDot = part.indexOf('.', firstDot + 1);
        if (firstDot === -1 || secondDot === -1) {
          throw new Error(`Invalid .or() filter segment: ${part}`);
        }
        const col = part.slice(0, firstDot).trim();
        const op = part.slice(firstDot + 1, secondDot).trim();
        const rawVal = part.slice(secondDot + 1);

        const colIdent = `${alias}.${quoteIdent(col)}`;
        switch (op) {
          case 'eq':
            params.push(rawVal);
            return `${colIdent} = $${params.length}`;
          case 'neq':
            params.push(rawVal);
            return `${colIdent} <> $${params.length}`;
          case 'gt':
            params.push(rawVal);
            return `${colIdent} > $${params.length}`;
          case 'gte':
            params.push(rawVal);
            return `${colIdent} >= $${params.length}`;
          case 'lt':
            params.push(rawVal);
            return `${colIdent} < $${params.length}`;
          case 'lte':
            params.push(rawVal);
            return `${colIdent} <= $${params.length}`;
          case 'ilike':
            params.push(rawVal);
            return `${colIdent} ILIKE $${params.length}`;
          case 'like':
            params.push(rawVal);
            return `${colIdent} LIKE $${params.length}`;
          case 'is':
            if (rawVal === 'null') return `${colIdent} IS NULL`;
            if (rawVal === 'true') return `${colIdent} IS TRUE`;
            return `${colIdent} IS FALSE`;
          default:
            throw new Error(`Unsupported .or() operator: ${op}`);
        }
      });
      return `(${clauses.join(' OR ')})`;
    });
    return this;
  }

  order(column: string, options?: { ascending?: boolean }): this {
    this.orders.push({
      column,
      ascending: options?.ascending ?? true,
    });
    return this;
  }

  limit(count: number): this {
    this.limitValue = count;
    return this;
  }

  range(from: number, to: number): this {
    this.offsetValue = Math.max(0, from);
    this.limitValue = Math.max(0, to - from + 1);
    return this;
  }

  single(): NeonQueryBuilder<TRow, TRow> {
    this.cardinality = 'single';
    return this as unknown as NeonQueryBuilder<TRow, TRow>;
  }

  maybeSingle(): NeonQueryBuilder<TRow, TRow | null> {
    this.cardinality = 'maybeSingle';
    return this as unknown as NeonQueryBuilder<TRow, TRow | null>;
  }

  then<TResult1 = DbResult<TResult>, TResult2 = never>(
    onfulfilled?: ((value: DbResult<TResult>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  private buildWhereSql(alias: string, params: unknown[]): string {
    if (this.whereBuilders.length === 0) return '';
    const parts = this.whereBuilders.map((fn) => fn(alias, params));
    return ` WHERE ${parts.join(' AND ')}`;
  }

  private buildOrderLimitSql(alias: string, params: unknown[]): string {
    let sql = '';
    if (this.orders.length > 0) {
      const orderExprs = this.orders.map(
        (o) => `${alias}.${quoteIdent(o.column)} ${o.ascending ? 'ASC' : 'DESC'}`,
      );
      sql += ` ORDER BY ${orderExprs.join(', ')}`;
    }
    if (this.limitValue !== null) {
      params.push(this.limitValue);
      sql += ` LIMIT $${params.length}`;
    }
    if (this.offsetValue !== null) {
      params.push(this.offsetValue);
      sql += ` OFFSET $${params.length}`;
    }
    return sql;
  }

  private async execute(): Promise<DbResult<TResult>> {
    try {
      const pool = getPool();
      const quotedTable = quoteIdent(this.table);
      const baseAlias = '"t0"';

      if (this.op === 'select') {
        const parsed = parseSelectClause(this.table, this.selectColumns, baseAlias);
        const joinsSql = parsed.joinClauses.length > 0 ? ` ${parsed.joinClauses.join(' ')}` : '';

        if (this.selectOptions.head) {
          const countParams: unknown[] = [];
          const whereSql = this.buildWhereSql(baseAlias, countParams);
          const countQuery = `SELECT COUNT(*)::int AS count FROM ${quotedTable} ${baseAlias}${joinsSql}${whereSql}`;
          const countRes = await pool.query(countQuery, countParams);
          const total = Number(countRes.rows[0]?.count ?? 0);
          return { data: null as unknown as TResult, error: null, count: total };
        }

        const params: unknown[] = [];
        const whereSql = this.buildWhereSql(baseAlias, params);
        const orderLimitSql = this.buildOrderLimitSql(baseAlias, params);
        const dataQuery = `SELECT ${parsed.selectExprs.join(', ')} FROM ${quotedTable} ${baseAlias}${joinsSql}${whereSql}${orderLimitSql}`;

        let exactCount: number | null = null;
        if (this.selectOptions.count) {
          const countParams: unknown[] = [];
          const countWhereSql = this.buildWhereSql(baseAlias, countParams);
          const countQuery = `SELECT COUNT(*)::int AS count FROM ${quotedTable} ${baseAlias}${joinsSql}${countWhereSql}`;
          const [dataRes, countRes] = await Promise.all([
            pool.query(dataQuery, params),
            pool.query(countQuery, countParams),
          ]);
          exactCount = Number(countRes.rows[0]?.count ?? 0);
          return this.formatRows(dataRes.rows, exactCount);
        }

        const dataRes = await pool.query(dataQuery, params);
        return this.formatRows(dataRes.rows, null);
      }

      // Mutations: insert, upsert, update, delete
      if ((this.op === 'insert' || this.op === 'upsert') && this.mutationPayload.length === 0) {
        return this.formatRows([], 0);
      }

      const params: unknown[] = [];
      let mutationCteSql = '';

      if (this.op === 'insert' || this.op === 'upsert') {
        const colSet = new Set<string>();
        for (const item of this.mutationPayload) {
          for (const [k, v] of Object.entries(item)) {
            if (v !== undefined) colSet.add(k);
          }
        }
        const columns = Array.from(colSet);
        const quotedCols = columns.map(quoteIdent).join(', ');
        const valueTuples = this.mutationPayload.map((item) => {
          const tuplePlaceholders = columns.map((col) => {
            const val = item[col];
            if (val === undefined) return 'DEFAULT';
            params.push(val);
            return `$${params.length}`;
          });
          return `(${tuplePlaceholders.join(', ')})`;
        });

        mutationCteSql = `INSERT INTO ${quotedTable} (${quotedCols}) VALUES ${valueTuples.join(', ')}`;

        if (this.op === 'upsert') {
          const conflictCols = (this.upsertOptions.onConflict || 'id')
            .split(',')
            .map((c) => quoteIdent(c.trim()))
            .join(', ');
          if (this.upsertOptions.ignoreDuplicates) {
            mutationCteSql += ` ON CONFLICT (${conflictCols}) DO NOTHING`;
          } else {
            const conflictSet = new Set(
              (this.upsertOptions.onConflict || 'id').split(',').map((c) => c.trim()),
            );
            const updateCols = columns.filter((c) => !conflictSet.has(c));
            const targetCols = updateCols.length > 0 ? updateCols : columns;
            const setAssignments = targetCols
              .map((c) => `${quoteIdent(c)} = EXCLUDED.${quoteIdent(c)}`)
              .join(', ');
            mutationCteSql += ` ON CONFLICT (${conflictCols}) DO UPDATE SET ${setAssignments}`;
          }
        }
      } else if (this.op === 'update') {
        const item = this.mutationPayload[0] || {};
        const entries = Object.entries(item).filter(([, v]) => v !== undefined);
        if (entries.length === 0) {
          return this.formatRows([], 0);
        }
        const setParts = entries.map(([k, v]) => {
          params.push(v);
          return `${quoteIdent(k)} = $${params.length}`;
        });
        const whereSql = this.buildWhereSql(quotedTable, params);
        mutationCteSql = `UPDATE ${quotedTable} SET ${setParts.join(', ')}${whereSql}`;
      } else if (this.op === 'delete') {
        const whereSql = this.buildWhereSql(quotedTable, params);
        mutationCteSql = `DELETE FROM ${quotedTable}${whereSql}`;
      }

      if (!this.hasReturningSelect) {
        const res = await pool.query(mutationCteSql, params);
        return {
          data: null as unknown as TResult,
          error: null,
          count: res.rowCount ?? null,
        };
      }

      const parsed = parseSelectClause(this.table, this.selectColumns, baseAlias);
      const joinsSql = parsed.joinClauses.length > 0 ? ` ${parsed.joinClauses.join(' ')}` : '';
      const fullSql = `WITH ${baseAlias} AS (${mutationCteSql} RETURNING *) SELECT ${parsed.selectExprs.join(', ')} FROM ${baseAlias}${joinsSql}`;
      const res = await pool.query(fullSql, params);
      return this.formatRows(res.rows, res.rowCount ?? null);
    } catch (err) {
      const pgErr = err as { message?: string; code?: string; detail?: string };
      return {
        data: null as unknown as TResult,
        error: {
          message: pgErr.message || 'Database query error',
          code: pgErr.code,
          details: pgErr.detail,
        },
        count: null,
      };
    }
  }

  private formatRows(rawRows: unknown[], count: number | null): DbResult<TResult> {
    const rows = normalizeValue(rawRows) as TRow[];
    if (this.cardinality === 'single') {
      if (rows.length !== 1) {
        return {
          data: null as unknown as TResult,
          error: {
            message:
              rows.length === 0
                ? 'JSON object requested, multiple (or no) rows returned'
                : 'JSON object requested, multiple rows returned',
            code: 'PGRST116',
          },
          count,
        };
      }
      return { data: rows[0] as unknown as TResult, error: null, count };
    }
    if (this.cardinality === 'maybeSingle') {
      if (rows.length === 0) {
        return { data: null as unknown as TResult, error: null, count };
      }
      if (rows.length > 1) {
        return {
          data: null as unknown as TResult,
          error: {
            message: 'JSON object requested, multiple rows returned',
            code: 'PGRST116',
          },
          count,
        };
      }
      return { data: rows[0] as unknown as TResult, error: null, count };
    }
    return { data: rows as unknown as TResult, error: null, count };
  }
}

export const db = {
  from<T extends TableName>(table: T): NeonQueryBuilder<TableRowMap[T], TableRowMap[T][]> {
    return new NeonQueryBuilder<TableRowMap[T], TableRowMap[T][]>(table);
  },
};
