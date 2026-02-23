import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createBenchmarkingStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 20, right: 40, bottom: 20, left: 140 },
  peerBand: {
    fill: tokens.colors.border,
    opacity: 0.5,
    height: 10,
  },
  medianTick: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 2,
    height: 18,
  },
  yourDot: {
    radius: 6,
    strokeWidth: 2,
    stroke: tokens.colors.surface,
  },
  aboveMedian: tokens.colors.series.emerald,
  belowMedian: tokens.colors.series.red,
  metricLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  valueLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
  },
  rowSpacing: 0,
  } as const;
}

export const benchmarkingStyles = createBenchmarkingStyles();
