import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createBurnupStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    completedArea: { fill: tokens.colors.series.teal, fillOpacity: 0.2 },
    completedLine: { stroke: tokens.colors.series.teal, strokeWidth: 2.5 },
    scopeLine: { stroke: tokens.colors.series.red, strokeWidth: 2, strokeDasharray: '8,4' },
    dot: { fill: tokens.colors.series.teal, r: 3 },
    remainingFill: { fill: tokens.colors.textMuted, fillOpacity: 0.05 },
    series: {
      completed: { color: tokens.colors.series.teal, label: 'Completed' },
      scope: { color: tokens.colors.series.red, label: 'Scope' },
    },
  } as const;
}

export const burnupStyles = createBurnupStyles();
