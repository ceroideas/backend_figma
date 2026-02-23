import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BenchmarkingChart.data';

export const meta: ChartMeta = {
  id: 'benchmarking',
  category: 'bar-chart',
  comparison: ['item'],
  title: 'Peer Benchmarking',
  subtitle: 'Company performance vs industry peer group',
  componentName: 'BenchmarkingChart',
  getData: toExportRows,
  order: 245,
  tamboDescription: 'Compares company KPI performance against industry peer benchmarks, showing your value as a dot relative to the peer 25th–75th percentile range and median for each metric',
  tags: ['finance', 'analytics'],
  recommendation: {
    intents: ['compare', 'ranking'],
    shapes: ['categorical', 'multi-series'],
    minItems: 3,
    maxItems: 20,
    complexity: 2,
    renderAs: 'bar',
  },
};
