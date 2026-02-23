/**
 * Auto-migration for observability schema.
 * Creates all tables on first call, then caches the result.
 * Uses the same getPool() from database.ts — no separate connection needed.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { getPool, isDatabaseEnabled } from '../database';

let _migrated = false;

const MIGRATIONS: { id: string; sql: string }[] = [
  {
    id: '001_create_schema',
    sql: `CREATE SCHEMA IF NOT EXISTS observability`,
  },
  {
    id: '002_message_metrics',
    sql: `CREATE TABLE IF NOT EXISTS observability.message_metrics (
      id BIGSERIAL PRIMARY KEY,
      thread_id TEXT,
      message_id TEXT,
      model_id TEXT,
      variant_name TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      input_tokens INT,
      output_tokens INT,
      total_tokens INT,
      input_cost_usd NUMERIC(10,6),
      output_cost_usd NUMERIC(10,6),
      total_cost_usd NUMERIC(10,6),
      duration_ms INT,
      step_count INT,
      finish_reason TEXT,
      tool_call_count INT,
      tool_error_count INT,
      feedback_rating TEXT,
      feedback_category TEXT,
      feedback_comment TEXT
    )`,
  },
  {
    id: '003_tool_calls',
    sql: `CREATE TABLE IF NOT EXISTS observability.tool_calls (
      id BIGSERIAL PRIMARY KEY,
      message_metric_id BIGINT REFERENCES observability.message_metrics(id) ON DELETE CASCADE,
      tool_name TEXT,
      step_number INT,
      success BOOLEAN,
      duration_ms INT,
      used_sample_data BOOLEAN,
      chart_id TEXT,
      error_message TEXT
    )`,
  },
  {
    id: '004_model_pricing',
    sql: `CREATE TABLE IF NOT EXISTS observability.model_pricing (
      model_id TEXT PRIMARY KEY,
      input_cost_per_1k NUMERIC(10,6),
      output_cost_per_1k NUMERIC(10,6)
    )`,
  },
  {
    id: '005_seed_pricing',
    sql: `INSERT INTO observability.model_pricing (model_id, input_cost_per_1k, output_cost_per_1k) VALUES
      ('anthropic/claude-sonnet-4.6', 0.003, 0.015),
      ('anthropic/claude-haiku-3.5', 0.0008, 0.004),
      ('openai/gpt-4o', 0.0025, 0.01),
      ('openai/gpt-4o-mini', 0.00015, 0.0006),
      ('google/gemini-flash-1.5', 0.000075, 0.0003)
      ON CONFLICT (model_id) DO NOTHING`,
  },
  {
    id: '006_model_configs',
    sql: `CREATE TABLE IF NOT EXISTS observability.model_configs (
      id SERIAL PRIMARY KEY,
      variant_name TEXT UNIQUE,
      model_id TEXT,
      weight INT DEFAULT 1,
      is_active BOOLEAN DEFAULT true,
      max_output_tokens INT
    )`,
  },
  {
    id: '007_seed_control',
    sql: `INSERT INTO observability.model_configs (variant_name, model_id, weight)
      VALUES ('control', 'anthropic/claude-sonnet-4.6', 1)
      ON CONFLICT (variant_name) DO NOTHING`,
  },
  {
    id: '008_thread_variants',
    sql: `CREATE TABLE IF NOT EXISTS observability.thread_variants (
      thread_id TEXT PRIMARY KEY,
      variant_name TEXT,
      assigned_at TIMESTAMPTZ DEFAULT NOW()
    )`,
  },
  {
    id: '009_jobs',
    sql: `CREATE TABLE IF NOT EXISTS observability.jobs (
      id BIGSERIAL PRIMARY KEY,
      type TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      payload JSONB,
      result JSONB,
      error TEXT,
      thread_id TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      started_at TIMESTAMPTZ,
      completed_at TIMESTAMPTZ,
      attempts INT DEFAULT 0,
      max_attempts INT DEFAULT 3
    )`,
  },
  {
    id: '010_embeddings',
    sql: `CREATE TABLE IF NOT EXISTS observability.embeddings (
      id BIGSERIAL PRIMARY KEY,
      thread_id TEXT,
      content_hash TEXT,
      s3_key TEXT,
      model_id TEXT,
      dimensions INT,
      text_preview TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )`,
  },
  {
    id: '011_daily_summary',
    sql: `CREATE TABLE IF NOT EXISTS observability.daily_summary (
      date DATE,
      model_id TEXT,
      variant_name TEXT DEFAULT '',
      total_requests INT DEFAULT 0,
      total_input_tokens BIGINT DEFAULT 0,
      total_output_tokens BIGINT DEFAULT 0,
      total_cost_usd NUMERIC(10,6) DEFAULT 0,
      avg_duration_ms INT DEFAULT 0,
      thumbs_up INT DEFAULT 0,
      thumbs_down INT DEFAULT 0,
      tool_calls INT DEFAULT 0,
      tool_errors INT DEFAULT 0,
      PRIMARY KEY (date, model_id, variant_name)
    )`,
  },
  {
    id: '012_indexes',
    sql: `
      CREATE INDEX IF NOT EXISTS idx_mm_thread ON observability.message_metrics(thread_id);
      CREATE INDEX IF NOT EXISTS idx_mm_created ON observability.message_metrics(created_at);
      CREATE INDEX IF NOT EXISTS idx_tc_metric ON observability.tool_calls(message_metric_id);
      CREATE INDEX IF NOT EXISTS idx_jobs_status ON observability.jobs(status) WHERE status = 'pending';
      CREATE INDEX IF NOT EXISTS idx_embeddings_thread ON observability.embeddings(thread_id)
    `,
  },
];

/**
 * Run all pending migrations. Safe to call multiple times — only runs once per process.
 */
export async function ensureObservabilitySchema(): Promise<void> {
  if (_migrated || !isDatabaseEnabled()) return;

  try {
    const pool = await getPool();

    // Create migrations tracking table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS observability._migrations (
        id TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    // Check which migrations have been applied
    const applied = await pool.query('SELECT id FROM observability._migrations');
    const appliedSet = new Set(applied.rows.map((r: any) => r.id));

    for (const m of MIGRATIONS) {
      if (appliedSet.has(m.id)) continue;
      await pool.query(m.sql);
      await pool.query(
        'INSERT INTO observability._migrations (id) VALUES ($1) ON CONFLICT DO NOTHING',
        [m.id],
      );
    }

    _migrated = true;
    console.log('[observability] schema ready');
  } catch (err) {
    // First run may fail if schema doesn't exist yet for _migrations table
    // Try creating schema first, then retry
    try {
      const pool = await getPool();
      await pool.query('CREATE SCHEMA IF NOT EXISTS observability');
      await pool.query(`
        CREATE TABLE IF NOT EXISTS observability._migrations (
          id TEXT PRIMARY KEY,
          applied_at TIMESTAMPTZ DEFAULT NOW()
        )
      `);

      const applied = await pool.query('SELECT id FROM observability._migrations');
      const appliedSet = new Set(applied.rows.map((r: any) => r.id));

      for (const m of MIGRATIONS) {
        if (appliedSet.has(m.id)) continue;
        await pool.query(m.sql);
        await pool.query(
          'INSERT INTO observability._migrations (id) VALUES ($1) ON CONFLICT DO NOTHING',
          [m.id],
        );
      }

      _migrated = true;
      console.log('[observability] schema ready (retry succeeded)');
    } catch (retryErr) {
      console.error('[observability] migration failed:', retryErr);
      // Don't throw — observability should never break the chat
    }
  }
}
