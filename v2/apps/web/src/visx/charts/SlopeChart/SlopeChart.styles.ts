import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSlopeStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: {
    top: 24,
    right: 120,
    bottom: 40,
    left: 120,
  },
  lineWidth: 2,
  dotRadius: 4,
  improved: {
    color: tokens.colors.series.emerald,
  },
  declined: {
    color: tokens.colors.series.red,
  },
  neutral: {
    color: tokens.colors.series.cyan,
  },
  label: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    color: tokens.colors.textPrimary,
  },
  yearLabel: {
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    color: tokens.colors.textSecondary,
    fontWeight: 600,
  },
} as const;
}

export const slopeStyles = createSlopeStyles();
