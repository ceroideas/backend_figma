import type { ParsedInput, Recommendation, RenderableChartType } from './types';
import { inferIntent } from './inferIntent';
import { scoreCharts, getRenderAs, getChartName } from './scoreCharts';

/**
 * Orchestrate the full recommendation pipeline:
 * parsed input → infer intent → score all charts → return top pick + alternatives
 */
export function recommendChart(parsed: ParsedInput): Recommendation {
  const intent = inferIntent(parsed.intent, parsed.shape);
  const scored = scoreCharts(parsed, intent, 4);

  if (scored.length === 0) {
    return {
      chartId: 'bar',
      renderAs: 'bar',
      title: 'Data Overview',
      reasoning: 'Showing your data as a bar chart.',
      alternatives: [],
    };
  }

  const top = scored[0];
  const renderAs = getRenderAs(top.chartId);
  const name = getChartName(top.chartId);

  // Build a title that reflects the intent
  const INTENT_TITLES: Record<string, string> = {
    compare: 'Category Comparison',
    trend: 'Trend Over Time',
    composition: 'Proportion Breakdown',
    distribution: 'Value Distribution',
    relationship: 'Relationship Plot',
    ranking: 'Ranked Overview',
    flow: 'Flow Diagram',
    geospatial: 'Geographic View',
    progress: 'Progress Tracker',
    deviation: 'Deviation Analysis',
  };

  const title = INTENT_TITLES[intent] ?? 'Data Overview';

  return {
    chartId: top.chartId,
    renderAs,
    title,
    reasoning: top.reasoning,
    alternatives: scored.slice(1),
  };
}

/** Re-export for backward compatibility */
export type { Recommendation, RenderableChartType };
