import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createWaterfallStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { ...chartTheme.margin, bottom: 80 },
  bar: {
    positiveColor: tokens.colors.series.emerald,
    negativeColor: tokens.colors.series.red,
    totalColor: tokens.colors.series.blue,
    barRadius: 0,
    barOpacity: 0.9,
  },
  connector: {
    stroke: tokens.colors.border,
    strokeDasharray: '3,3',
    strokeWidth: 1,
  },
  label: {
    labelColor: tokens.colors.textSecondary,
    valueColor: tokens.colors.textPrimary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
  },
} as const;
}

export const waterfallStyles = createWaterfallStyles();
