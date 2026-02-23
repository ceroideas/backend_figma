import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createGradientIntervalStyles(
  tokens: ThemeTokens = defaultTokens,
  chartTheme: ChartThemeConfig = defaultChartTheme,
) {
  return {
    ...chartTheme,
    margin: { top: 24, right: 40, bottom: 56, left: 120 },
    band95: {
      fill: tokens.colors.series.blue,
      opacity: 0.15,
      height: 0.7,
    },
    band80: {
      fill: tokens.colors.series.blue,
      opacity: 0.30,
      height: 0.5,
    },
    band50: {
      fill: tokens.colors.series.blue,
      opacity: 0.55,
      height: 0.3,
    },
    dot: {
      fill: tokens.colors.series.blue,
      radius: 5,
      stroke: tokens.colors.surface,
      strokeWidth: 2,
    },
    zeroLine: {
      stroke: tokens.colors.textMuted,
      strokeWidth: 1,
      strokeDasharray: '4,3',
    },
  } as const;
}

export const gradientIntervalStyles = createGradientIntervalStyles();
