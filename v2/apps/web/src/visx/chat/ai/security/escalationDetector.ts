/**
 * Escalation Detector — conversation-level risk tracking.
 *
 * Tracks cumulative risk per thread across multiple messages.
 * A sophisticated attacker stays below per-message thresholds —
 * this catches the multi-turn escalation pattern.
 *
 * When cumulative score exceeds RESTRICTED_THRESHOLD, the thread
 * enters restricted mode: dangerous tools are stripped, keeping
 * only safe chart-related tools.
 */

interface ThreadRisk {
  score: number;
  lastUpdate: number;
  restricted: boolean;
}

/** Score at which a thread enters restricted mode. */
const RESTRICTED_THRESHOLD = 80;

/** Score decays 20% per this interval. */
const DECAY_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

/** In-memory risk tracker — one per thread. */
const threadRisks = new Map<string, ThreadRisk>();

/** Periodic cleanup interval (every 30 min, clear stale threads). */
const CLEANUP_INTERVAL_MS = 30 * 60 * 1000;
let cleanupTimer: ReturnType<typeof setInterval> | null = null;

function startCleanup() {
  if (cleanupTimer) return;
  cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [id, risk] of threadRisks) {
      // Remove threads inactive for > 2 hours
      if (now - risk.lastUpdate > 2 * 60 * 60 * 1000) {
        threadRisks.delete(id);
      }
    }
  }, CLEANUP_INTERVAL_MS);
  // Don't block Node.js exit
  if (typeof cleanupTimer === 'object' && 'unref' in cleanupTimer) {
    cleanupTimer.unref();
  }
}

/** Apply time-based decay to a thread's score. */
function decayScore(risk: ThreadRisk, now: number): number {
  const elapsed = now - risk.lastUpdate;
  if (elapsed <= 0) return risk.score;

  const decayPeriods = elapsed / DECAY_INTERVAL_MS;
  // Each period decays 20%
  return risk.score * Math.pow(0.8, decayPeriods);
}

/**
 * Record a message's guard score for a thread.
 * Returns whether the thread should be in restricted mode.
 */
export function recordThreadRisk(
  threadId: string,
  messageScore: number,
): { restricted: boolean; cumulativeScore: number } {
  startCleanup();

  const now = Date.now();
  let risk = threadRisks.get(threadId);

  if (!risk) {
    risk = { score: 0, lastUpdate: now, restricted: false };
    threadRisks.set(threadId, risk);
  }

  // Apply decay before adding new score
  risk.score = decayScore(risk, now) + messageScore;
  risk.lastUpdate = now;

  // Check threshold
  if (risk.score >= RESTRICTED_THRESHOLD) {
    risk.restricted = true;
  }

  return {
    restricted: risk.restricted,
    cumulativeScore: Math.round(risk.score),
  };
}

/**
 * Tools to KEEP in restricted mode — safe chart-related tools only.
 * Everything else (workspace, database, code execution) is stripped.
 */
export const SAFE_TOOL_KEYS = new Set([
  'lookup_chart',
  'render_chart',
  'suggest_followups',
  'profile_data',
  'transform_data',
  'update_component',
]);

/**
 * Filter a tool record to only include safe tools.
 */
export function restrictTools<T>(tools: Record<string, T>): Record<string, T> {
  const restricted: Record<string, T> = {};
  for (const [key, value] of Object.entries(tools)) {
    if (SAFE_TOOL_KEYS.has(key)) {
      restricted[key] = value;
    }
  }
  return restricted;
}
