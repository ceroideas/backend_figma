import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createBurndownStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    actualLine: { stroke: tokens.colors.series.blue, strokeWidth: 2.5 },
    idealLine: { stroke: tokens.colors.textMuted, strokeWidth: 1.5, strokeDasharray: '6,4' },
    fillOpacity: 0.08,
    fillColor: tokens.colors.series.blue,
    dot: { fill: tokens.colors.series.blue, r: 3.5 },
    series: {
      remaining: { color: tokens.colors.series.blue, label: 'Remaining' },
      ideal: { color: tokens.colors.textMuted, label: 'Ideal' },
    },
  } as const;
}

export const burndownStyles = createBurndownStyles();
