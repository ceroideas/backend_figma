/**
 * Simple PostgreSQL-backed job queue.
 * Uses SELECT ... FOR UPDATE SKIP LOCKED for safe concurrency.
 * Runs a polling worker that auto-starts on first enqueue.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { getPool, isDatabaseEnabled } from '../database';
import { ensureObservabilitySchema } from './migrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Job {
  id: number;
  type: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  payload: any;
  result: any;
  error: string | null;
  threadId: string | null;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  attempts: number;
  maxAttempts: number;
}

type JobHandler = (payload: any) => Promise<any>;

// ---------------------------------------------------------------------------
// Handler registry
// ---------------------------------------------------------------------------

const _handlers = new Map<string, JobHandler>();

export function registerHandler(type: string, handler: JobHandler): void {
  _handlers.set(type, handler);
}

// ---------------------------------------------------------------------------
// Enqueue
// ---------------------------------------------------------------------------

export async function enqueueJob(
  type: string,
  payload: any,
  threadId?: string,
  maxAttempts = 3,
): Promise<number | null> {
  if (!isDatabaseEnabled()) return null;

  try {
    await ensureObservabilitySchema();
    const pool = await getPool();
    const result = await pool.query(
      `INSERT INTO observability.jobs (type, payload, thread_id, max_attempts)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [type, JSON.stringify(payload), threadId || null, maxAttempts],
    );
    const jobId = result.rows[0]?.id;

    // Auto-start worker if not running
    startWorker();

    return jobId ? Number(jobId) : null;
  } catch (err) {
    console.error('[jobQueue] enqueue failed:', err);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Claim & process
// ---------------------------------------------------------------------------

async function claimAndProcess(): Promise<boolean> {
  const pool = await getPool();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Claim one pending job
    const result = await client.query(
      `SELECT id, type, payload, attempts, max_attempts, thread_id
       FROM observability.jobs
       WHERE status = 'pending' AND attempts < max_attempts
       ORDER BY id ASC
       LIMIT 1
       FOR UPDATE SKIP LOCKED`,
    );

    if (result.rows.length === 0) {
      await client.query('COMMIT');
      return false;
    }

    const job = result.rows[0];
    const jobId = job.id;

    // Mark as running
    await client.query(
      `UPDATE observability.jobs
       SET status = 'running', started_at = NOW(), attempts = attempts + 1
       WHERE id = $1`,
      [jobId],
    );
    await client.query('COMMIT');

    // Process outside the transaction
    const handler = _handlers.get(job.type);
    if (!handler) {
      await failJob(pool, jobId, `No handler registered for type: ${job.type}`);
      return true;
    }

    try {
      const payload = typeof job.payload === 'string' ? JSON.parse(job.payload) : job.payload;
      const result = await handler(payload);
      await completeJob(pool, jobId, result);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      const canRetry = Number(job.attempts) + 1 < Number(job.max_attempts);
      if (canRetry) {
        // Reset to pending for retry
        await pool.query(
          `UPDATE observability.jobs SET status = 'pending', error = $1 WHERE id = $2`,
          [errorMsg, jobId],
        );
      } else {
        await failJob(pool, jobId, errorMsg);
      }
    }

    return true;
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch { /* ignore */ }
    console.error('[jobQueue] claim error:', err);
    return false;
  } finally {
    client.release();
  }
}

async function completeJob(pool: any, jobId: number, result: any): Promise<void> {
  await pool.query(
    `UPDATE observability.jobs
     SET status = 'completed', result = $1, completed_at = NOW()
     WHERE id = $2`,
    [JSON.stringify(result), jobId],
  );
}

async function failJob(pool: any, jobId: number, error: string): Promise<void> {
  await pool.query(
    `UPDATE observability.jobs
     SET status = 'failed', error = $1, completed_at = NOW()
     WHERE id = $2`,
    [error, jobId],
  );
}

// ---------------------------------------------------------------------------
// Worker (polling)
// ---------------------------------------------------------------------------

let _workerRunning = false;
let _workerInterval: ReturnType<typeof setInterval> | null = null;

export function startWorker(intervalMs = 5000): void {
  if (_workerRunning) return;
  _workerRunning = true;

  _workerInterval = setInterval(async () => {
    try {
      // Process jobs until none left
      let processed = true;
      while (processed) {
        processed = await claimAndProcess();
      }
    } catch (err) {
      console.error('[jobQueue] worker tick error:', err);
    }
  }, intervalMs);

  // Run once immediately
  claimAndProcess().catch(() => {});
}

export function stopWorker(): void {
  if (_workerInterval) {
    clearInterval(_workerInterval);
    _workerInterval = null;
  }
  _workerRunning = false;
}

// ---------------------------------------------------------------------------
// Job status query
// ---------------------------------------------------------------------------

export async function getJobStatus(jobId: number): Promise<Job | null> {
  if (!isDatabaseEnabled()) return null;

  try {
    const pool = await getPool();
    const result = await pool.query(
      `SELECT id, type, status, payload, result, error, thread_id,
              created_at, started_at, completed_at, attempts, max_attempts
       FROM observability.jobs WHERE id = $1`,
      [jobId],
    );

    if (result.rows.length === 0) return null;

    const r = result.rows[0];
    return {
      id: Number(r.id),
      type: r.type,
      status: r.status,
      payload: typeof r.payload === 'string' ? JSON.parse(r.payload) : r.payload,
      result: r.result ? (typeof r.result === 'string' ? JSON.parse(r.result) : r.result) : null,
      error: r.error,
      threadId: r.thread_id,
      createdAt: r.created_at,
      startedAt: r.started_at,
      completedAt: r.completed_at,
      attempts: Number(r.attempts),
      maxAttempts: Number(r.max_attempts),
    };
  } catch (err) {
    console.error('[jobQueue] getJobStatus failed:', err);
    return null;
  }
}
