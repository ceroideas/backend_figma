import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createProgressStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  ringColors: [
    tokens.colors.series.blue,
    tokens.colors.series.teal,
    tokens.colors.series.emerald,
    tokens.colors.series.amber,
  ],
  backgroundRing: tokens.colors.borderLight,
  ringWidth: 12,
  ringGap: 8,
  label: {
    fill: tokens.colors.textPrimary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  centerLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 32,
    fontFamily: tokens.fonts.ui,
    fontWeight: 700,
  },
  centerSub: {
    fill: tokens.colors.textMuted,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
  legend: {
    itemWidth: 120,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
  },
} as const;
}

export const progressStyles = createProgressStyles();
