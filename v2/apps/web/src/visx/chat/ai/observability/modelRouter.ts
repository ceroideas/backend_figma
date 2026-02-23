/**
 * A/B test model router.
 * Assigns threads to model variants via weighted random selection.
 * Sticky — once a thread is assigned, it stays on that variant.
 *
 * Disabled by default. Set AB_TEST_ENABLED=true to activate.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { getPool, isDatabaseEnabled } from '../database';
import { ensureObservabilitySchema } from './migrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ModelConfig {
  variantName: string;
  modelId: string;
  weight: number;
  maxOutputTokens?: number;
}

interface ModelSelection {
  model: any;
  modelId: string;
  variantName: string;
  maxOutputTokens?: number;
}

// ---------------------------------------------------------------------------
// Env helpers
// ---------------------------------------------------------------------------

function getEnv(key: string): string | undefined {
  return (import.meta.env?.[key] as string | undefined) ?? process.env[key];
}

function isABTestEnabled(): boolean {
  return getEnv('AB_TEST_ENABLED') === 'true';
}

// ---------------------------------------------------------------------------
// Config cache (60s TTL)
// ---------------------------------------------------------------------------

let _configCache: ModelConfig[] | null = null;
let _configFetchedAt = 0;
const CONFIG_TTL_MS = 60_000;

async function loadConfigs(): Promise<ModelConfig[]> {
  const now = Date.now();
  if (_configCache && now - _configFetchedAt < CONFIG_TTL_MS) {
    return _configCache;
  }

  try {
    const pool = await getPool();
    const result = await pool.query(
      `SELECT variant_name, model_id, weight, max_output_tokens
       FROM observability.model_configs
       WHERE is_active = true`,
    );
    _configCache = result.rows.map((r: any) => ({
      variantName: r.variant_name,
      modelId: r.model_id,
      weight: Number(r.weight),
      maxOutputTokens: r.max_output_tokens ? Number(r.max_output_tokens) : undefined,
    }));
    _configFetchedAt = now;
    return _configCache!;
  } catch {
    return _configCache ?? [{ variantName: 'control', modelId: 'anthropic/claude-sonnet-4.6', weight: 1 }];
  }
}

// ---------------------------------------------------------------------------
// Weighted random selection
// ---------------------------------------------------------------------------

function weightedRandom(configs: ModelConfig[]): ModelConfig {
  const totalWeight = configs.reduce((sum, c) => sum + c.weight, 0);
  let r = Math.random() * totalWeight;
  for (const config of configs) {
    r -= config.weight;
    if (r <= 0) return config;
  }
  return configs[configs.length - 1];
}

// ---------------------------------------------------------------------------
// Variant assignment (sticky per thread)
// ---------------------------------------------------------------------------

async function assignVariant(threadId: string): Promise<ModelConfig> {
  const configs = await loadConfigs();
  if (configs.length === 0) {
    return { variantName: 'control', modelId: 'anthropic/claude-sonnet-4.6', weight: 1 };
  }

  // Check existing assignment
  try {
    const pool = await getPool();
    const existing = await pool.query(
      'SELECT variant_name FROM observability.thread_variants WHERE thread_id = $1',
      [threadId],
    );

    if (existing.rows.length > 0) {
      const name = existing.rows[0].variant_name;
      const config = configs.find(c => c.variantName === name);
      if (config) return config;
      // Variant was deactivated — reassign
    }

    // Assign new variant
    const selected = weightedRandom(configs);
    await pool.query(
      `INSERT INTO observability.thread_variants (thread_id, variant_name)
       VALUES ($1, $2)
       ON CONFLICT (thread_id) DO UPDATE SET variant_name = $2, assigned_at = NOW()`,
      [threadId, selected.variantName],
    );

    return selected;
  } catch {
    return configs[0];
  }
}

// ---------------------------------------------------------------------------
// Provider cache
// ---------------------------------------------------------------------------

let _provider: ReturnType<typeof createOpenRouter> | null = null;

function getProvider(): ReturnType<typeof createOpenRouter> {
  if (!_provider) {
    const apiKey = getEnv('OPENROUTER_API_KEY');
    if (!apiKey) throw new Error('OPENROUTER_API_KEY is not set');
    _provider = createOpenRouter({ apiKey });
  }
  return _provider;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Get the model for a thread. If A/B testing is enabled, assigns a variant.
 * Falls back to the default model if DB is unavailable or A/B is disabled.
 */
export async function getModelForThread(threadId: string): Promise<ModelSelection> {
  if (!isABTestEnabled() || !isDatabaseEnabled()) {
    const modelId = getEnv('OPENROUTER_MODEL') || 'anthropic/claude-sonnet-4.6';
    return {
      model: getProvider()(modelId),
      modelId,
      variantName: 'control',
    };
  }

  try {
    await ensureObservabilitySchema();
    const config = await assignVariant(threadId);
    return {
      model: getProvider()(config.modelId),
      modelId: config.modelId,
      variantName: config.variantName,
      maxOutputTokens: config.maxOutputTokens,
    };
  } catch (err) {
    console.error('[modelRouter] fallback to default:', err);
    const modelId = getEnv('OPENROUTER_MODEL') || 'anthropic/claude-sonnet-4.6';
    return {
      model: getProvider()(modelId),
      modelId,
      variantName: 'control',
    };
  }
}
