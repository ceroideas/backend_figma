import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './CashFlowTimelineChart.data';

export const meta: ChartMeta = {
  id: 'cashflowtimeline',
  category: 'stacked-bar-chart',
  comparison: ['time-series', 'component'],
  title: 'Project Cash Flows',
  subtitle: 'Net present value of projected cash flows over 10-year horizon',
  componentName: 'CashFlowTimelineChart',
  getData: toExportRows,
  order: 214,
  tags: ['finance', 'valuation'],
  tamboDescription: 'Visualizes projected cash flows over a multi-year horizon as positive/negative bars with NPV breakeven line, IRR annotation, and opacity decay to represent discounting — ideal for investment appraisal and capital budgeting analysis.',
  recommendation: {
    intents: ['trend', 'deviation'],
    shapes: ['timeseries', 'categorical'],
    minItems: 5,
    maxItems: 30,
    complexity: 2,
    renderAs: 'bar',
  },
};
