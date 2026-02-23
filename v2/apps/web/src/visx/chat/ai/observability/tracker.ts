/**
 * Observability tracker for AI chat.
 * Records token usage, cost, tool calls, and feedback per message.
 * All operations are fire-and-forget — errors never affect the chat stream.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { getPool, isDatabaseEnabled } from '../database';
import { ensureObservabilitySchema } from './migrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TrackerContext {
  threadId: string;
  modelId: string;
  variantName?: string;
  startTime: number;
}

interface PricingEntry {
  inputCostPer1k: number;
  outputCostPer1k: number;
}

// ---------------------------------------------------------------------------
// Pricing cache (5-minute TTL)
// ---------------------------------------------------------------------------

let _pricingCache: Map<string, PricingEntry> | null = null;
let _pricingFetchedAt = 0;
const PRICING_TTL_MS = 5 * 60 * 1000;

async function getPricing(): Promise<Map<string, PricingEntry>> {
  const now = Date.now();
  if (_pricingCache && now - _pricingFetchedAt < PRICING_TTL_MS) {
    return _pricingCache;
  }

  try {
    const pool = await getPool();
    const result = await pool.query(
      'SELECT model_id, input_cost_per_1k, output_cost_per_1k FROM observability.model_pricing',
    );
    const map = new Map<string, PricingEntry>();
    for (const row of result.rows) {
      map.set(row.model_id, {
        inputCostPer1k: parseFloat(row.input_cost_per_1k),
        outputCostPer1k: parseFloat(row.output_cost_per_1k),
      });
    }
    _pricingCache = map;
    _pricingFetchedAt = now;
    return map;
  } catch {
    return _pricingCache || new Map();
  }
}

function computeCost(
  pricing: Map<string, PricingEntry>,
  modelId: string,
  inputTokens: number,
  outputTokens: number,
): { inputCost: number; outputCost: number; totalCost: number } {
  const entry = pricing.get(modelId);
  if (!entry) return { inputCost: 0, outputCost: 0, totalCost: 0 };
  const inputCost = (inputTokens / 1000) * entry.inputCostPer1k;
  const outputCost = (outputTokens / 1000) * entry.outputCostPer1k;
  return { inputCost, outputCost, totalCost: inputCost + outputCost };
}

// ---------------------------------------------------------------------------
// onFinish callback factory
// ---------------------------------------------------------------------------

/**
 * Creates an `onFinish` callback for `streamText()`.
 * Records metrics into PostgreSQL observability tables.
 */
export function createOnFinish(ctx: TrackerContext) {
  return async (event: any) => {
    if (!isDatabaseEnabled()) return;

    try {
      await ensureObservabilitySchema();

      const pool = await getPool();
      const durationMs = Date.now() - ctx.startTime;

      // Extract token usage
      const usage = event.usage || {};
      const inputTokens = usage.promptTokens || 0;
      const outputTokens = usage.completionTokens || 0;
      const totalTokens = inputTokens + outputTokens;

      // Compute cost
      const pricing = await getPricing();
      const { inputCost, outputCost, totalCost } = computeCost(
        pricing,
        ctx.modelId,
        inputTokens,
        outputTokens,
      );

      // Extract tool call info from steps
      const steps: any[] = event.steps || [];
      let toolCallCount = 0;
      let toolErrorCount = 0;
      const toolDetails: Array<{
        toolName: string;
        stepNumber: number;
        success: boolean;
        chartId?: string;
        errorMessage?: string;
      }> = [];

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        const calls = step.toolCalls || [];
        const results = step.toolResults || [];

        for (let j = 0; j < calls.length; j++) {
          toolCallCount++;
          const call = calls[j];
          const result = results[j];
          const success = !result?.error;
          if (!success) toolErrorCount++;

          // Try to extract chart_id from tool args
          const chartId =
            call.args?.chartType ||
            call.args?.chartId ||
            call.args?.chart_type ||
            undefined;

          toolDetails.push({
            toolName: call.toolName,
            stepNumber: i,
            success,
            chartId: chartId ? String(chartId) : undefined,
            errorMessage: result?.error ? String(result.error) : undefined,
          });
        }
      }

      // Insert message metrics
      const metricResult = await pool.query(
        `INSERT INTO observability.message_metrics (
          thread_id, message_id, model_id, variant_name,
          input_tokens, output_tokens, total_tokens,
          input_cost_usd, output_cost_usd, total_cost_usd,
          duration_ms, step_count, finish_reason,
          tool_call_count, tool_error_count
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        RETURNING id`,
        [
          ctx.threadId,
          event.responseId || null,
          ctx.modelId,
          ctx.variantName || null,
          inputTokens,
          outputTokens,
          totalTokens,
          inputCost,
          outputCost,
          totalCost,
          durationMs,
          steps.length,
          event.finishReason || null,
          toolCallCount,
          toolErrorCount,
        ],
      );

      const metricId = metricResult.rows[0]?.id;

      // Insert tool call details
      if (metricId && toolDetails.length > 0) {
        for (const td of toolDetails) {
          await pool.query(
            `INSERT INTO observability.tool_calls (
              message_metric_id, tool_name, step_number, success,
              chart_id, error_message
            ) VALUES ($1, $2, $3, $4, $5, $6)`,
            [metricId, td.toolName, td.stepNumber, td.success, td.chartId || null, td.errorMessage || null],
          );
        }
      }

      // Upsert daily summary
      const today = new Date().toISOString().slice(0, 10);
      await pool.query(
        `INSERT INTO observability.daily_summary (
          date, model_id, variant_name,
          total_requests, total_input_tokens, total_output_tokens,
          total_cost_usd, avg_duration_ms, tool_calls, tool_errors
        ) VALUES ($1, $2, $3, 1, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (date, model_id, variant_name)
        DO UPDATE SET
          total_requests = observability.daily_summary.total_requests + 1,
          total_input_tokens = observability.daily_summary.total_input_tokens + $4,
          total_output_tokens = observability.daily_summary.total_output_tokens + $5,
          total_cost_usd = observability.daily_summary.total_cost_usd + $6,
          avg_duration_ms = (
            (observability.daily_summary.avg_duration_ms * observability.daily_summary.total_requests + $7)
            / (observability.daily_summary.total_requests + 1)
          ),
          tool_calls = observability.daily_summary.tool_calls + $8,
          tool_errors = observability.daily_summary.tool_errors + $9`,
        [
          today,
          ctx.modelId,
          ctx.variantName || '',
          inputTokens,
          outputTokens,
          totalCost,
          durationMs,
          toolCallCount,
          toolErrorCount,
        ],
      );

      console.log(
        `[observability] recorded: ${totalTokens} tokens, $${totalCost.toFixed(4)}, ${toolCallCount} tool calls, ${durationMs}ms`,
      );
    } catch (err) {
      console.error('[observability] tracker error (non-fatal):', err);
    }
  };
}

// ---------------------------------------------------------------------------
// Feedback update
// ---------------------------------------------------------------------------

/**
 * Updates a message's feedback fields in the metrics table.
 * Also updates daily summary thumbs counters.
 */
export async function updateMessageFeedback(
  messageId: string,
  rating: 'up' | 'down',
  category?: string,
  comment?: string,
): Promise<void> {
  if (!isDatabaseEnabled()) return;

  try {
    await ensureObservabilitySchema();
    const pool = await getPool();

    // Update the message_metrics row
    await pool.query(
      `UPDATE observability.message_metrics
       SET feedback_rating = $1, feedback_category = $2, feedback_comment = $3
       WHERE message_id = $4`,
      [rating, category || null, comment || null, messageId],
    );

    // Update daily summary thumbs counters
    const metricRow = await pool.query(
      `SELECT model_id, variant_name, created_at::date as date
       FROM observability.message_metrics WHERE message_id = $1 LIMIT 1`,
      [messageId],
    );

    if (metricRow.rows.length > 0) {
      const { model_id, variant_name, date } = metricRow.rows[0];
      const col = rating === 'up' ? 'thumbs_up' : 'thumbs_down';
      await pool.query(
        `UPDATE observability.daily_summary
         SET ${col} = ${col} + 1
         WHERE date = $1 AND model_id = $2 AND variant_name = $3`,
        [date, model_id, variant_name || ''],
      );
    }
  } catch (err) {
    console.error('[observability] feedback update error (non-fatal):', err);
  }
}
