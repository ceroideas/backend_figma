import { tokens as defaultTokens, withAlpha } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createContourStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  densityFills: [
    withAlpha(tokens.colors.series.blue, 0.05),
    withAlpha(tokens.colors.series.blue, 0.15),
    withAlpha(tokens.colors.series.blue, 0.30),
    withAlpha(tokens.colors.series.blue, 0.50),
    withAlpha(tokens.colors.series.blue, 0.70),
  ] as string[],
  densityStrokes: [
    { color: tokens.colors.series.blue, opacity: 0.15 },
    { color: tokens.colors.series.blue, opacity: 0.25 },
    { color: tokens.colors.series.blue, opacity: 0.40 },
    { color: tokens.colors.series.blue, opacity: 0.60 },
    { color: tokens.colors.series.blue, opacity: 0.80 },
  ],
  dot: {
    color: tokens.colors.series.blue,
    radius: 2,
    opacity: 0.3,
  },
  axisLabel: {
    fill: tokens.colors.textMuted,
  },
  legend: {
    labelColor: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
  },
} as const;
}

export const contourStyles = createContourStyles();
