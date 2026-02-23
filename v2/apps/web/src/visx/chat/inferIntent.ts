import type { ComparisonIntent, DataShape } from './types';

/** Map from data shape to default intent when no keywords are found */
const SHAPE_DEFAULT_INTENT: Record<DataShape, ComparisonIntent> = {
  categorical: 'compare',
  timeseries: 'trend',
  proportions: 'composition',
  distribution: 'distribution',
  xy: 'relationship',
  'multi-series': 'compare',
  hierarchical: 'composition',
  flow: 'flow',
  matrix: 'relationship',
  range: 'progress',
  ranking: 'ranking',
};

/** Adjacent intents — partial credit in scoring */
export const ADJACENT_INTENTS: Record<ComparisonIntent, ComparisonIntent[]> = {
  compare: ['ranking', 'deviation'],
  trend: ['progress', 'deviation'],
  composition: ['compare', 'ranking'],
  distribution: ['relationship', 'compare'],
  relationship: ['distribution', 'compare'],
  ranking: ['compare', 'composition'],
  flow: ['composition', 'progress'],
  geospatial: ['compare', 'distribution'],
  progress: ['trend', 'deviation'],
  deviation: ['compare', 'trend'],
};

/**
 * Infer the user's analytical intent from extracted keywords and data shape.
 * Keywords take priority; if none found, fall back to shape-based defaults.
 */
export function inferIntent(
  keywordIntent: ComparisonIntent | null,
  shape: DataShape,
): ComparisonIntent {
  // Keyword-detected intent takes priority
  if (keywordIntent) return keywordIntent;

  // Fall back to shape-based default
  return SHAPE_DEFAULT_INTENT[shape];
}
