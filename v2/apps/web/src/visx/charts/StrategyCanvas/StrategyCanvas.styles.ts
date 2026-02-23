import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createStrategyCanvasStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,

  series: {
    'Our Company': {
      color: tokens.colors.series.blue,
      label: 'Our Company',
    },
    'Competitor A': {
      color: tokens.colors.series.teal,
      label: 'Competitor A',
    },
    'Competitor B': {
      color: tokens.colors.series.red,
      label: 'Competitor B',
    },
  } as Record<string, { color: string; label: string }>,

  strokeWidth: 2.5,
  dotRadius: 5,
  dotFillOpacity: 1,

  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    textColor: tokens.colors.textSecondary,
    dotSize: 8,
    gap: 20,
  },
  } as const;
}

export const strategyCanvasStyles = createStrategyCanvasStyles();

