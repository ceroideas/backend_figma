import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createDivergingBarStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 32, right: 48, bottom: 40, left: 180 },
  bar: {
    borderRadius: 0,
  },
  series: {
    stronglyDisagree: tokens.colors.series.red,
    disagree: tokens.colors.series.rose,
    neutral: tokens.colors.border,
    agree: tokens.colors.series.cyan,
    stronglyAgree: tokens.colors.series.blue,
  },
  centerLine: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 1,
  },
  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    itemSpacing: 16,
    dotSize: 8,
  },
} as const;
}

export const divergingBarStyles = createDivergingBarStyles();
