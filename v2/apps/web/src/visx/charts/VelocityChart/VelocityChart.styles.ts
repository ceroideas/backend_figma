import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createVelocityStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    completedBar: { fill: tokens.colors.series.blue },
    committedBar: { fill: tokens.colors.series.cyan, fillOpacity: 0.4 },
    averageLine: { stroke: tokens.colors.series.red, strokeWidth: 2, strokeDasharray: '6,3' },
    barRadius: 0,
    barGap: 0.2,
    innerPadding: 0.05,
    series: {
      completed: { color: tokens.colors.series.blue, label: 'Completed' },
      committed: { color: tokens.colors.series.cyan, label: 'Committed' },
      average: { color: tokens.colors.series.red, label: '3-Sprint Avg' },
    },
  } as const;
}

export const velocityStyles = createVelocityStyles();
