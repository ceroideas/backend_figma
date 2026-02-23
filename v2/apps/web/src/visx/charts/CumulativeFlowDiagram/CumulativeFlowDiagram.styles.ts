import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createCumulativeFlowStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    areas: {
      done: { fill: tokens.colors.series.green, fillOpacity: 0.85 },
      review: { fill: tokens.colors.series.teal, fillOpacity: 0.85 },
      inProgress: { fill: tokens.colors.series.amber, fillOpacity: 0.85 },
      todo: { fill: tokens.colors.series.cyan, fillOpacity: 0.85 },
    },
    areaStroke: { strokeWidth: 1, stroke: tokens.colors.surface },
    series: {
      done: { color: tokens.colors.series.green, label: 'Done' },
      review: { color: tokens.colors.series.teal, label: 'In Review' },
      inProgress: { color: tokens.colors.series.amber, label: 'In Progress' },
      todo: { color: tokens.colors.series.cyan, label: 'To Do' },
    },
  } as const;
}

export const cumulativeFlowStyles = createCumulativeFlowStyles();
