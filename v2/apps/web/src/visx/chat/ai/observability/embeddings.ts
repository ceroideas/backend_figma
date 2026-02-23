/**
 * Embedding generation, storage, and similarity search.
 * Vectors stored in S3, metadata in PostgreSQL.
 * Uses OpenRouter's OpenAI-compatible embeddings endpoint.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { getPool, isDatabaseEnabled } from '../database';
import { getS3Config, s3Put, s3Get, s3List, prefixKey } from '../s3';
import { ensureObservabilitySchema } from './migrate';
import { registerHandler, enqueueJob } from './jobQueue';

// ---------------------------------------------------------------------------
// Env helpers
// ---------------------------------------------------------------------------

function getEnv(key: string): string | undefined {
  return (import.meta.env?.[key] as string | undefined) ?? process.env[key];
}

// ---------------------------------------------------------------------------
// Hashing
// ---------------------------------------------------------------------------

async function sha256(text: string): Promise<string> {
  const mod = 'node:' + 'crypto';
  const crypto = await (Function('m', 'return import(m)') as (m: string) => Promise<any>)(mod);
  const c = crypto.default || crypto;
  return c.createHash('sha256').update(text).digest('hex');
}

// ---------------------------------------------------------------------------
// Generate embedding via OpenRouter
// ---------------------------------------------------------------------------

export async function generateEmbedding(text: string): Promise<{ vector: number[]; model: string; dimensions: number }> {
  const apiKey = getEnv('OPENROUTER_API_KEY');
  if (!apiKey) throw new Error('OPENROUTER_API_KEY not set');

  const model = getEnv('EMBEDDING_MODEL') || 'openai/text-embedding-3-small';

  const response = await fetch('https://openrouter.ai/api/v1/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      input: text.slice(0, 8192), // Cap at 8K chars
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Embedding API error ${response.status}: ${body}`);
  }

  const data = await response.json();
  const vector: number[] = data.data?.[0]?.embedding || [];
  return { vector, model, dimensions: vector.length };
}

// ---------------------------------------------------------------------------
// Store embedding (S3 + PostgreSQL metadata)
// ---------------------------------------------------------------------------

export async function storeEmbedding(
  threadId: string,
  text: string,
  vector: number[],
  model: string,
  dimensions: number,
): Promise<void> {
  const hash = await sha256(text);
  const s3Config = getS3Config();

  // Store vector in S3
  const s3Key = `embeddings/${threadId}/${hash}.json`;
  if (s3Config) {
    await s3Put(s3Config, prefixKey(s3Config, s3Key), JSON.stringify(vector));
  }

  // Store metadata in PostgreSQL
  if (isDatabaseEnabled()) {
    await ensureObservabilitySchema();
    const pool = await getPool();
    await pool.query(
      `INSERT INTO observability.embeddings (thread_id, content_hash, s3_key, model_id, dimensions, text_preview)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT DO NOTHING`,
      [threadId, hash, s3Key, model, dimensions, text.slice(0, 200)],
    );
  }
}

// ---------------------------------------------------------------------------
// Cosine similarity
// ---------------------------------------------------------------------------

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom === 0 ? 0 : dot / denom;
}

// ---------------------------------------------------------------------------
// Find similar (load from S3, compute in JS)
// ---------------------------------------------------------------------------

export async function findSimilar(
  queryVector: number[],
  limit = 5,
): Promise<Array<{ threadId: string; textPreview: string; score: number }>> {
  if (!isDatabaseEnabled()) return [];

  const s3Config = getS3Config();
  if (!s3Config) return [];

  try {
    await ensureObservabilitySchema();
    const pool = await getPool();

    // Get recent embeddings metadata
    const metaResult = await pool.query(
      `SELECT thread_id, s3_key, text_preview
       FROM observability.embeddings
       ORDER BY created_at DESC
       LIMIT 200`,
    );

    if (metaResult.rows.length === 0) return [];

    // Load vectors from S3 and compute similarity
    const results: Array<{ threadId: string; textPreview: string; score: number }> = [];

    for (const row of metaResult.rows) {
      try {
        const obj = await s3Get(s3Config, prefixKey(s3Config, row.s3_key));
        if (!obj) continue;
        const vector = JSON.parse(obj.content);
        const score = cosineSimilarity(queryVector, vector);
        results.push({
          threadId: row.thread_id,
          textPreview: row.text_preview,
          score,
        });
      } catch {
        // Skip broken embeddings
      }
    }

    // Sort by similarity score descending, return top N
    results.sort((a, b) => b.score - a.score);
    return results.slice(0, limit);
  } catch (err) {
    console.error('[embeddings] findSimilar error:', err);
    return [];
  }
}

// ---------------------------------------------------------------------------
// Job handler for async embedding computation
// ---------------------------------------------------------------------------

registerHandler('compute_embedding', async (payload: { threadId: string; text: string }) => {
  const { threadId, text } = payload;
  if (!text || text.length < 10) return { skipped: true, reason: 'text too short' };

  const { vector, model, dimensions } = await generateEmbedding(text);
  await storeEmbedding(threadId, text, vector, model, dimensions);

  return { stored: true, model, dimensions };
});

// ---------------------------------------------------------------------------
// Helper to enqueue embedding job from tracker
// ---------------------------------------------------------------------------

export async function enqueueEmbeddingJob(threadId: string, text: string): Promise<number | null> {
  return enqueueJob('compute_embedding', { threadId, text }, threadId);
}
