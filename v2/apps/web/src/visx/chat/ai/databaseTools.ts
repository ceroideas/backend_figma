/**
 * Database exploration tools for the AI agent.
 *
 * Three tools that let the AI inspect schema, preview tables,
 * and run read-only SQL queries against the PostgreSQL database.
 *
 * NOTE: Server-side only (Astro SSR API route).
 */

import { z } from 'zod';
import { tool } from 'ai';
import {
  isDatabaseEnabled,
  inspectSchema,
  previewTable,
  queryReadOnly,
} from './database';

// ---------------------------------------------------------------------------
// Tools
// ---------------------------------------------------------------------------

export const inspect_database = tool({
  description:
    'List all tables in the PostgreSQL database with their columns, data types, primary keys, and foreign keys. Call this first to understand what data is available before querying.',
  inputSchema: z.object({}),
  execute: async () => {
    try {
      const schema = await inspectSchema();
      return {
        success: true,
        tables: schema.tables.map(t => ({
          name: t.name,
          rowCountEstimate: t.rowCountEstimate,
          columns: t.columns.map(c => ({
            name: c.name,
            type: c.dataType,
            nullable: c.nullable,
            primaryKey: c.isPrimaryKey || undefined,
            foreignKey: c.foreignKey || undefined,
          })),
        })),
        totalColumns: schema.totalColumns,
        tableCount: schema.tables.length,
      };
    } catch (err) {
      console.error('[inspect_database]', err);
      return { success: false, error: 'Database operation failed' };
    }
  },
});

export const preview_table = tool({
  description:
    'Preview sample rows from a database table. Use this after inspect_database to understand the actual data values, formats, and distributions before writing queries.',
  inputSchema: z.object({
    table: z.string().describe('Table name (e.g. "accounts", "deals")'),
    limit: z.number().optional().describe('Number of rows to preview (default: 20, max: 100)'),
  }),
  execute: async ({ table, limit }) => {
    try {
      const result = await previewTable(table, limit);
      return {
        success: true,
        table,
        columns: result.columns,
        rows: result.rows,
        rowCount: result.rowCount,
        durationMs: result.durationMs,
      };
    } catch (err) {
      console.error('[preview_table]', err);
      const msg = err instanceof Error ? err.message : '';
      // Keep intentional validation errors
      if (msg.includes('Table not found')) {
        return { success: false, error: msg };
      }
      return { success: false, error: 'Database operation failed' };
    }
  },
});

export const query_database = tool({
  description:
    'Run a read-only SQL query against the PostgreSQL database. Only SELECT, WITH, and EXPLAIN are allowed. Results are capped at 100 rows. Use the results with render_chart or transform_data to visualize the data.',
  inputSchema: z.object({
    sql: z.string().describe('SQL query (SELECT only)'),
    description: z.string().describe('Brief description of what this query does'),
  }),
  execute: async ({ sql, description }) => {
    try {
      const result = await queryReadOnly(sql);
      return {
        success: true,
        description,
        sql,
        columns: result.columns,
        rows: result.rows,
        rowCount: result.rowCount,
        truncated: result.truncated,
        durationMs: result.durationMs,
      };
    } catch (err) {
      console.error('[query_database]', err);
      const msg = err instanceof Error ? err.message : '';
      // Keep SQL validation errors (e.g. "Blocked keyword", "Only SELECT…")
      if (msg.includes('Blocked keyword') || msg.includes('Only SELECT') || msg.includes('Only read-only')) {
        return { success: false, error: msg, sql };
      }
      return { success: false, error: 'Database operation failed', sql };
    }
  },
});

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export const databaseTools = {
  inspect_database,
  preview_table,
  query_database,
};

export { isDatabaseEnabled } from './database';
