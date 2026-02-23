import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';
import type { SeriesKey } from './LineChart.data';

export function createLineStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  series: {
    revenue: {
      color: tokens.colors.series.blue,
      label: 'Revenue',
    },
    costs: {
      color: tokens.colors.series.teal,
      label: 'Costs',
    },
    profit: {
      color: tokens.colors.series.emerald,
      label: 'Profit',
    },
  } satisfies Record<SeriesKey, { color: string; label: string }>,
  strokeWidth: 2.5,
  dotRadius: 0,
  dotStroke: tokens.colors.surface,
  dotStrokeWidth: 0,
  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    textColor: tokens.colors.textSecondary,
    dotSize: 8,
    gap: 20,
  },
} as const;
}

export const lineStyles = createLineStyles();
