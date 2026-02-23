import type { ComparisonIntent, DataShape, ParsedInput, ScoredChart, RenderableChartType, ChartRecommendation } from './types';
import { ADJACENT_INTENTS } from './inferIntent';
import { getRecommendableCharts } from '@core/registry';

/**
 * Build fitness index from the dynamic chart registry.
 * Each entry comes from the `recommendation` field in .meta.ts files.
 */
function getFitnessIndex(): Map<string, { rec: ChartRecommendation; title: string }> {
  const index = new Map<string, { rec: ChartRecommendation; title: string }>();
  for (const chart of getRecommendableCharts()) {
    if (chart.meta.recommendation) {
      index.set(chart.meta.id, { rec: chart.meta.recommendation, title: chart.meta.title });
    }
  }
  return index;
}

/** Generate a reasoning string explaining why this chart was chosen */
function generateReasoning(
  title: string,
  fit: ChartRecommendation,
  intent: ComparisonIntent,
  shape: DataShape,
  itemCount: number,
): string {
  const parts: string[] = [];

  if (fit.intents[0] === intent) {
    parts.push(`designed for ${intent} analysis`);
  } else if (fit.intents.includes(intent)) {
    parts.push(`supports ${intent} analysis`);
  }

  if (fit.shapes[0] === shape) {
    parts.push(`optimized for ${shape} data`);
  }

  if (itemCount >= fit.minItems && itemCount <= fit.maxItems) {
    parts.push(`${itemCount} items is ideal`);
  } else if (itemCount < fit.minItems) {
    parts.push(`works better with ${fit.minItems}+ items`);
  } else {
    parts.push(`may be crowded with ${itemCount} items (max ~${fit.maxItems})`);
  }

  return `**${title}** — ${parts.join(', ')}.`;
}

/**
 * Score all charts against the parsed input and return top results.
 */
export function scoreCharts(
  parsed: ParsedInput,
  intent: ComparisonIntent,
  topN: number = 3,
): ScoredChart[] {
  const index = getFitnessIndex();
  const results: ScoredChart[] = [];

  for (const [chartId, { rec: fit, title }] of index) {
    // Intent match (40% weight)
    let intentMatch = 0;
    if (fit.intents.includes(intent)) {
      intentMatch = fit.intents[0] === intent ? 1.0 : 0.8;
    } else {
      const adjacent = ADJACENT_INTENTS[intent] ?? [];
      if (fit.intents.some(i => adjacent.includes(i))) {
        intentMatch = 0.3;
      }
    }

    // Shape match (35% weight)
    let shapeMatch = 0;
    if (fit.shapes.includes(parsed.shape)) {
      shapeMatch = fit.shapes[0] === parsed.shape ? 1.0 : 0.8;
    } else {
      // Convertible shapes: categorical ↔ ranking, distribution ↔ values
      const convertible: Record<string, DataShape[]> = {
        categorical: ['ranking'],
        ranking: ['categorical'],
        distribution: ['categorical'],
        timeseries: ['categorical'],
        proportions: ['categorical'],
      };
      if (convertible[parsed.shape]?.some(s => fit.shapes.includes(s))) {
        shapeMatch = 0.4;
      }
    }

    // Skip charts with zero relevance
    if (intentMatch === 0 && shapeMatch === 0) continue;

    // Readability (15% weight) — how well the item count fits
    const sweetSpot = (fit.minItems + fit.maxItems) / 2;
    const range = (fit.maxItems - fit.minItems) / 2 || 1;
    let readability: number;
    if (parsed.itemCount < fit.minItems) {
      readability = Math.max(0, 1 - (fit.minItems - parsed.itemCount) / fit.minItems);
    } else if (parsed.itemCount > fit.maxItems) {
      readability = Math.max(0, 1 - (parsed.itemCount - fit.maxItems) / fit.maxItems);
    } else {
      readability = Math.max(0.5, 1 - Math.abs(parsed.itemCount - sweetSpot) / range);
    }

    // Simplicity (10% weight) — prefer simpler charts
    const simplicity = (6 - fit.complexity) / 5;

    const score = Math.round(
      intentMatch * 40 + shapeMatch * 35 + readability * 15 + simplicity * 10,
    );

    results.push({
      chartId,
      score,
      reasoning: generateReasoning(title, fit, intent, parsed.shape, parsed.itemCount),
      fitness: { intentMatch, shapeMatch, readability, simplicity },
    });
  }

  // Sort by score descending, then by complexity ascending for ties
  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const aComplexity = index.get(a.chartId)?.rec.complexity ?? 5;
    const bComplexity = index.get(b.chartId)?.rec.complexity ?? 5;
    return aComplexity - bComplexity;
  });

  return results.slice(0, topN);
}

/** Get the renderable chart type for a given chart ID */
export function getRenderAs(chartId: string): RenderableChartType {
  const index = getFitnessIndex();
  return index.get(chartId)?.rec.renderAs ?? 'bar';
}

/** Get the human-readable name for a chart ID */
export function getChartName(chartId: string): string {
  const index = getFitnessIndex();
  return index.get(chartId)?.title ?? chartId;
}
