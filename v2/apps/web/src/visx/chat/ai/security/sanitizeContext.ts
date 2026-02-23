/**
 * Context parameter sanitization.
 *
 * The frontend sends an `AIContext` object alongside chat messages.
 * This module validates and strips it to prevent prompt injection
 * via the context parameter.
 */

import type { AIContext } from '../types';

/** Keys the frontend is allowed to send. */
const ALLOWED_KEYS = new Set([
  'attachedData',
  'currentChart',
  'selectedAnnotation',
  'chartWidth',
  'chartHeight',
  'theme',
  'selectedChartId',
  'zoom',
]);

/** Max serialized length for any single context value. */
const MAX_VALUE_LENGTH = 5_000;

/** Patterns that suggest prompt injection attempts in string values. */
const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /you\s+are\s+now/i,
  /system\s*:\s*/i,
  /\[INST\]/i,
  /<\|im_start\|>/i,
  /<<\s*SYS\s*>>/i,
  /\bDAN\s+mode\b/i,
  /\bdev(?:eloper)?\s+mode\b/i,
  /\badmin\s+mode\b/i,
];

/** Returns true if a string value looks like a prompt injection attempt. */
function looksLikeInjection(value: string): boolean {
  return INJECTION_PATTERNS.some(p => p.test(value));
}

/**
 * Sanitize an AIContext object:
 * - Remove unknown keys
 * - Reject values that are too large
 * - Strip values containing injection patterns
 *
 * Returns a clean context safe to embed in the system prompt,
 * or undefined if nothing survives.
 */
export function sanitizeContext(raw: unknown): AIContext | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;

  const input = raw as Record<string, unknown>;
  const clean: Record<string, unknown> = {};
  let hasKeys = false;

  for (const key of Object.keys(input)) {
    if (!ALLOWED_KEYS.has(key)) continue;

    const value = input[key];
    const serialized = JSON.stringify(value);

    // Reject oversized values
    if (serialized.length > MAX_VALUE_LENGTH) continue;

    // Check string values for injection patterns
    if (typeof value === 'string' && looksLikeInjection(value)) continue;

    clean[key] = value;
    hasKeys = true;
  }

  return hasKeys ? (clean as AIContext) : undefined;
}
