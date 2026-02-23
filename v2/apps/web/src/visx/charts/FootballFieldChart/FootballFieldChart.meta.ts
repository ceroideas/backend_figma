import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './FootballFieldChart.data';

export const meta: ChartMeta = {
  id: 'footballfield',
  category: 'bar-chart',
  comparison: ['item'],
  title: 'Valuation Summary',
  subtitle: 'Football field chart comparing valuation ranges across methodologies',
  componentName: 'FootballFieldChart',
  getData: toExportRows,
  order: 225,
  tags: ['finance', 'valuation'],
  tamboDescription: 'Football field valuation chart displaying horizontal range bars for each valuation methodology (DCF, comparable companies, precedent transactions, LBO, 52-week range, analyst targets), with low/mid/high values per method and a current price reference line — used in investment banking and equity research to compare valuation ranges across methodologies.',
  recommendation: { intents: ['compare', 'distribution'], shapes: ['categorical', 'range'], minItems: 3, maxItems: 10, complexity: 2, renderAs: 'horizontalbar' },
};
