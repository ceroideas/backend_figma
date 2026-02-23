import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createHexbinStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  colorRange: [
    tokens.colors.borderLight,
    tokens.colors.series.green,
    tokens.colors.series.cyan,
    tokens.colors.series.sky,
    tokens.colors.series.teal,
    tokens.colors.series.blue,
  ] as string[],
  hex: {
    stroke: tokens.colors.surface,
    strokeWidth: 1,
    opacity: 0.8,
  },
  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    textColor: tokens.colors.textSecondary,
    barHeight: 10,
    barWidth: 200,
  },
} as const;
}

export const hexbinStyles = createHexbinStyles();
