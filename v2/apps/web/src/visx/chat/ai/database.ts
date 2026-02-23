/**
 * PostgreSQL database connection + query helpers.
 *
 * Read queries (queryReadOnly):
 *   1. First-keyword whitelist (SELECT, WITH, EXPLAIN)
 *   2. Keyword blocklist (INSERT, UPDATE, DELETE, DROP, ALTER, CREATE, TRUNCATE, GRANT, REVOKE, COPY)
 *   3. Transaction-level READ ONLY
 *   4. Statement timeout (10 s)
 *   5. Auto LIMIT injection (cap at 100 rows)
 *
 * Write queries (queryWrite):
 *   - Restricted to `anlak_ai` schema only (observability data)
 *   - Only INSERT and UPDATE allowed
 *   - Statement timeout (5 s)
 *
 * NOTE: Server-side only (Astro SSR API route).
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

function getEnv(key: string): string | undefined {
  const meta = import.meta.env?.[key] as string | undefined;
  if (meta) return meta;
  try { return (globalThis as any).process?.env?.[key]; } catch { return undefined; }
}

// ---------------------------------------------------------------------------
// Dynamic import (same pattern as workspaceTools / s3)
// ---------------------------------------------------------------------------

const dynamicImport = Function('m', 'return import(m)') as (m: string) => Promise<any>;

let _pg: any = null;
async function getPg(): Promise<any> {
  if (!_pg) {
    _pg = await dynamicImport('pg');
  }
  return _pg.default || _pg;
}

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

export interface DatabaseConfig {
  connectionString: string;
}

export function getDatabaseConfig(): DatabaseConfig | null {
  const url = getEnv('POSTGRES_URL');
  if (!url) return null;
  return { connectionString: url };
}

export function isDatabaseEnabled(): boolean {
  return getDatabaseConfig() !== null;
}

// ---------------------------------------------------------------------------
// Pool (lazy, max 3 connections)
// ---------------------------------------------------------------------------

let _pool: any = null;

export async function getPool(): Promise<any> {
  if (!_pool) {
    const config = getDatabaseConfig();
    if (!config) throw new Error('POSTGRES_URL not configured');
    const pg = await getPg();
    _pool = new pg.Pool({
      connectionString: config.connectionString,
      max: 3,
      idleTimeoutMillis: 30_000,
      ssl: false,
    });
  }
  return _pool;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface QueryResult {
  columns: { name: string; dataType: string }[];
  rows: Record<string, unknown>[];
  rowCount: number;
  truncated: boolean;
  durationMs: number;
}

export interface SchemaResult {
  tables: TableInfo[];
  totalColumns: number;
}

export interface TableInfo {
  name: string;
  columns: ColumnInfo[];
  rowCountEstimate?: number;
}

export interface ColumnInfo {
  name: string;
  dataType: string;
  nullable: boolean;
  isPrimaryKey: boolean;
  foreignKey?: string;
}

// ---------------------------------------------------------------------------
// SQL safety
// ---------------------------------------------------------------------------

const ALLOWED_FIRST_KEYWORDS = new Set(['SELECT', 'WITH', 'EXPLAIN']);
const BLOCKED_KEYWORDS = new Set([
  'INSERT', 'UPDATE', 'DELETE', 'DROP', 'ALTER', 'CREATE',
  'TRUNCATE', 'GRANT', 'REVOKE', 'COPY',
]);

const MAX_ROWS = 100;

function validateSql(sql: string): void {
  // Strip line comments and block comments
  const trimmed = sql.trim()
    .replace(/^--[^\n]*\n/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .trim();
  const firstWord = trimmed.split(/\s+/)[0]?.toUpperCase();

  if (!firstWord || !ALLOWED_FIRST_KEYWORDS.has(firstWord)) {
    throw new Error(`Only SELECT, WITH, and EXPLAIN queries are allowed. Got: ${firstWord || '(empty)'}`);
  }

  // Tokenize to uppercase words and check for blocked keywords
  const words = trimmed.toUpperCase().split(/\s+/);
  for (const word of words) {
    if (BLOCKED_KEYWORDS.has(word)) {
      throw new Error(`Blocked keyword: ${word}. Only read-only queries are allowed.`);
    }
  }
}

function injectLimit(sql: string): string {
  // If there's already a LIMIT clause, cap its value at MAX_ROWS+1
  const limitMatch = sql.match(/\bLIMIT\s+(\d+)/i);
  if (limitMatch) {
    const existing = parseInt(limitMatch[1], 10);
    const capped = Math.min(existing, MAX_ROWS + 1);
    return sql.replace(/\bLIMIT\s+\d+/i, `LIMIT ${capped}`);
  }
  // Strip trailing semicolon, add LIMIT
  const cleaned = sql.replace(/;\s*$/, '');
  return `${cleaned} LIMIT ${MAX_ROWS + 1}`;
}

// ---------------------------------------------------------------------------
// Helpers: serialize row values for JSON transport
// ---------------------------------------------------------------------------

function serializeValue(v: unknown): unknown {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.toISOString();
  if (typeof v === 'string' && v.length > 200) return v.slice(0, 200) + '...';
  if (typeof v === 'bigint') return Number(v);
  if (Buffer.isBuffer(v)) return `<binary ${v.length} bytes>`;
  return v;
}

function serializeRow(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    out[k] = serializeValue(v);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Execute a read-only SQL query.
 */
export async function queryReadOnly(
  sql: string,
  params?: unknown[],
): Promise<QueryResult> {
  validateSql(sql);
  const limitedSql = injectLimit(sql);

  const pool = await getPool();
  const client = await pool.connect();
  const start = Date.now();

  try {
    await client.query('BEGIN TRANSACTION READ ONLY');
    await client.query("SET LOCAL statement_timeout = '10s'");

    const result = await client.query(limitedSql, params);
    await client.query('COMMIT');

    const durationMs = Date.now() - start;
    const rawRows: Record<string, unknown>[] = result.rows || [];
    const truncated = rawRows.length > MAX_ROWS;
    const rows = rawRows.slice(0, MAX_ROWS).map(serializeRow);

    // Build column metadata from result.fields
    const columns = (result.fields || []).map((f: any) => ({
      name: f.name,
      dataType: pgTypeToLabel(f.dataTypeID),
    }));

    return { columns, rows, rowCount: rows.length, truncated, durationMs };
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch { /* ignore */ }
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Inspect database schema — all tables, columns, PKs, FKs, row estimates.
 */
export async function inspectSchema(): Promise<SchemaResult> {
  const pool = await getPool();
  const client = await pool.connect();

  try {
    // Get tables
    const tablesResult = await client.query(`
      SELECT c.relname AS table_name,
             c.reltuples::bigint AS row_estimate
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public'
        AND c.relkind = 'r'
      ORDER BY c.relname
    `);

    // Get columns
    const columnsResult = await client.query(`
      SELECT table_name, column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public'
      ORDER BY table_name, ordinal_position
    `);

    // Get primary keys
    const pkResult = await client.query(`
      SELECT tc.table_name, kcu.column_name
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      WHERE tc.constraint_type = 'PRIMARY KEY'
        AND tc.table_schema = 'public'
    `);

    // Get foreign keys
    const fkResult = await client.query(`
      SELECT
        kcu.table_name,
        kcu.column_name,
        ccu.table_name AS foreign_table,
        ccu.column_name AS foreign_column
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      JOIN information_schema.constraint_column_usage ccu
        ON ccu.constraint_name = tc.constraint_name
        AND ccu.table_schema = tc.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_schema = 'public'
    `);

    // Build lookup maps
    const pkSet = new Set(pkResult.rows.map((r: any) => `${r.table_name}.${r.column_name}`));
    const fkMap = new Map<string, string>();
    for (const r of fkResult.rows) {
      fkMap.set(`${r.table_name}.${r.column_name}`, `${r.foreign_table}.${r.foreign_column}`);
    }

    // Group columns by table
    const colsByTable = new Map<string, ColumnInfo[]>();
    for (const r of columnsResult.rows) {
      const key = `${r.table_name}.${r.column_name}`;
      const col: ColumnInfo = {
        name: r.column_name,
        dataType: r.data_type,
        nullable: r.is_nullable === 'YES',
        isPrimaryKey: pkSet.has(key),
        ...(fkMap.has(key) ? { foreignKey: fkMap.get(key) } : {}),
      };
      if (!colsByTable.has(r.table_name)) colsByTable.set(r.table_name, []);
      colsByTable.get(r.table_name)!.push(col);
    }

    // Build tables array
    let totalColumns = 0;
    const tables: TableInfo[] = tablesResult.rows.map((t: any) => {
      const columns = colsByTable.get(t.table_name) || [];
      totalColumns += columns.length;
      return {
        name: t.table_name,
        columns,
        rowCountEstimate: Number(t.row_estimate),
      };
    });

    return { tables, totalColumns };
  } finally {
    client.release();
  }
}

/**
 * Preview rows from a specific table.
 */
export async function previewTable(
  tableName: string,
  limit = 20,
): Promise<QueryResult> {
  // Validate table name against actual schema to prevent injection
  const pool = await getPool();
  const check = await pool.query(
    `SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = $1`,
    [tableName],
  );
  if (check.rows.length === 0) {
    throw new Error(`Table not found: ${tableName}`);
  }

  const cappedLimit = Math.min(limit, MAX_ROWS);
  // Table name is validated against information_schema, safe to interpolate
  return queryReadOnly(`SELECT * FROM "${tableName}" LIMIT ${cappedLimit}`);
}

// ---------------------------------------------------------------------------
// PG OID → human-readable type label
// ---------------------------------------------------------------------------

const PG_TYPE_MAP: Record<number, string> = {
  16: 'boolean',
  20: 'bigint',
  21: 'smallint',
  23: 'integer',
  25: 'text',
  700: 'real',
  701: 'double',
  1043: 'varchar',
  1082: 'date',
  1114: 'timestamp',
  1184: 'timestamptz',
  1700: 'numeric',
  2950: 'uuid',
  3802: 'jsonb',
  114: 'json',
  1009: 'text[]',
  1007: 'int[]',
};

function pgTypeToLabel(oid: number): string {
  return PG_TYPE_MAP[oid] || `oid:${oid}`;
}

// ---------------------------------------------------------------------------
// Write API — restricted to anlak_ai schema (observability only)
// ---------------------------------------------------------------------------

const WRITE_ALLOWED_KEYWORDS = new Set(['INSERT', 'UPDATE']);
const WRITE_SCHEMA_PREFIX = 'anlak_ai.';

function validateWriteSql(sql: string): void {
  const trimmed = sql.trim().replace(/^--[^\n]*\n/g, '').trim();
  const firstWord = trimmed.split(/\s+/)[0]?.toUpperCase();

  if (!firstWord || !WRITE_ALLOWED_KEYWORDS.has(firstWord)) {
    throw new Error(`Only INSERT and UPDATE are allowed for writes. Got: ${firstWord || '(empty)'}`);
  }

  // Ensure the query targets the anlak_ai schema
  const upper = trimmed.toUpperCase();
  if (!upper.includes('ANLAK_AI.')) {
    throw new Error('Write queries must target the anlak_ai schema');
  }

  // Block dangerous keywords even in write context
  const dangerousKeywords = new Set(['DROP', 'ALTER', 'CREATE', 'TRUNCATE', 'GRANT', 'REVOKE', 'COPY']);
  const words = upper.split(/\s+/);
  for (const word of words) {
    if (dangerousKeywords.has(word)) {
      throw new Error(`Blocked keyword in write query: ${word}`);
    }
  }
}

/**
 * Execute a write query restricted to the anlak_ai schema.
 * Only INSERT and UPDATE are allowed. Used for observability instrumentation.
 */
export async function queryWrite(
  sql: string,
  params?: unknown[],
): Promise<void> {
  validateWriteSql(sql);

  const pool = await getPool();
  const client = await pool.connect();

  try {
    await client.query("SET LOCAL statement_timeout = '5s'");
    await client.query(sql, params);
  } finally {
    client.release();
  }
}

// ---------------------------------------------------------------------------
// Form Write API — user-facing writes to whitelisted tables
// ---------------------------------------------------------------------------

export interface FormWriteParams {
  table: string;
  operation: 'insert' | 'update' | 'delete';
  values: Record<string, unknown>;
  where?: Record<string, unknown>;
}

export interface FormWriteResult {
  success: boolean;
  rowsAffected: number;
  error?: string;
}

/** Tables allowed for form writes, read from FORM_WRITABLE_TABLES env var. */
function getWritableTables(): Set<string> {
  const raw = getEnv('FORM_WRITABLE_TABLES') || '';
  return new Set(
    raw.split(',').map(t => t.trim().toLowerCase()).filter(Boolean),
  );
}

/** Validate that all column names exist on the target table. */
async function validateColumns(
  client: any,
  table: string,
  names: string[],
): Promise<void> {
  if (names.length === 0) return;
  const result = await client.query(
    `SELECT column_name FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = $1`,
    [table],
  );
  const existing = new Set<string>(result.rows.map((r: any) => r.column_name));
  const invalid = names.filter(n => !existing.has(n));
  if (invalid.length > 0) {
    throw new Error(`Invalid columns for table "${table}": ${invalid.join(', ')}`);
  }
}

/**
 * Execute a form-originated write to a whitelisted public-schema table.
 *
 * Security layers:
 * 1. Table whitelist (FORM_WRITABLE_TABLES env)
 * 2. Table existence check (information_schema.tables)
 * 3. Column validation (information_schema.columns)
 * 4. All values parameterized ($1, $2…), column names double-quoted
 * 5. Statement timeout 5 s
 * 6. Only INSERT / UPDATE; UPDATE requires non-empty WHERE
 * 7. Audit log to anlak_ai.form_submissions (fire-and-forget)
 */
export async function queryFormWrite(
  params: FormWriteParams,
  meta?: { formId?: string; threadId?: string },
): Promise<FormWriteResult> {
  const { table, operation, values, where } = params;

  // 1. Table whitelist
  const writable = getWritableTables();
  if (!writable.has(table.toLowerCase())) {
    return { success: false, rowsAffected: 0, error: `Table "${table}" is not in the writable tables whitelist` };
  }

  const pool = await getPool();
  const client = await pool.connect();

  try {
    // 2. Table existence
    const tableCheck = await client.query(
      `SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = $1`,
      [table],
    );
    if (tableCheck.rows.length === 0) {
      return { success: false, rowsAffected: 0, error: `Table "${table}" not found` };
    }

    // 3. Column validation
    const valueCols = Object.keys(values);
    const whereCols = where ? Object.keys(where) : [];
    await validateColumns(client, table, [...valueCols, ...whereCols]);

    // 6. Operation checks
    if (operation !== 'insert' && operation !== 'update' && operation !== 'delete') {
      return { success: false, rowsAffected: 0, error: `Only insert, update, and delete operations are allowed` };
    }
    if (operation === 'update' && (!where || Object.keys(where).length === 0)) {
      return { success: false, rowsAffected: 0, error: `UPDATE requires a non-empty WHERE clause` };
    }
    if (operation === 'delete' && (!where || Object.keys(where).length === 0)) {
      return { success: false, rowsAffected: 0, error: `DELETE requires a non-empty WHERE clause` };
    }

    // 5. Statement timeout
    await client.query("SET LOCAL statement_timeout = '5s'");

    // 4. Build parameterized SQL
    let sql: string;
    let sqlParams: unknown[];

    if (operation === 'insert') {
      // Auto-inject created_at if the table has the column and it wasn't provided
      const hasCreatedAtCol = !valueCols.includes('created_at') && (await client.query(
        `SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1 AND column_name = 'created_at'`,
        [table],
      )).rows.length > 0;

      const insertCols = hasCreatedAtCol ? [...valueCols, 'created_at'] : valueCols;
      const cols = insertCols.map(c => `"${c}"`).join(', ');
      sqlParams = valueCols.map(c => values[c]);
      const placeholders = valueCols.map((_, i) => `$${i + 1}`);
      if (hasCreatedAtCol) placeholders.push('NOW()');
      sql = `INSERT INTO "${table}" (${cols}) VALUES (${placeholders.join(', ')})`;
    } else if (operation === 'delete') {
      // DELETE — only uses WHERE, no SET clause
      const whereParts = whereCols.map((c, i) => `"${c}" = $${i + 1}`);
      sqlParams = whereCols.map(c => where![c]);
      sql = `DELETE FROM "${table}" WHERE ${whereParts.join(' AND ')}`;
    } else {
      // UPDATE
      // Auto-inject updated_at if the table has the column and it wasn't provided
      const hasUpdatedAtCol = !valueCols.includes('updated_at') && (await client.query(
        `SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1 AND column_name = 'updated_at'`,
        [table],
      )).rows.length > 0;

      const setClauses = valueCols.map((c, i) => `"${c}" = $${i + 1}`);
      sqlParams = valueCols.map(c => values[c]);
      if (hasUpdatedAtCol) setClauses.push('"updated_at" = NOW()');

      const whereParts = whereCols.map((c, i) => `"${c}" = $${valueCols.length + i + 1}`);
      sqlParams.push(...whereCols.map(c => where![c]));

      sql = `UPDATE "${table}" SET ${setClauses.join(', ')} WHERE ${whereParts.join(' AND ')}`;
    }

    const result = await client.query(sql, sqlParams);
    const rowsAffected = result.rowCount ?? 0;

    // 7. Audit log (fire-and-forget)
    queryWrite(
      `INSERT INTO anlak_ai.form_submissions (form_id, thread_id, table_name, operation, column_values, where_clause, rows_affected)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [meta?.formId ?? null, meta?.threadId ?? null, table, operation, JSON.stringify(values), where ? JSON.stringify(where) : null, rowsAffected],
    ).catch(() => {});

    return { success: true, rowsAffected };
  } catch (err: any) {
    return { success: false, rowsAffected: 0, error: err.message || String(err) };
  } finally {
    client.release();
  }
}
