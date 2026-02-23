import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createScatterMatrixStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  dot: {
    color: tokens.colors.series.blue,
    radius: 2,
    opacity: 0.5,
    hoverOpacity: 1,
    hoverRadius: 4,
  },
  cell: {
    borderColor: tokens.colors.border,
    borderWidth: 0.5,
  },
  diagonal: {
    background: tokens.colors.bg,
    textColor: tokens.colors.textPrimary,
    fontSize: 10,
    fontWeight: 600 as const,
    fontFamily: tokens.fonts.ui,
  },
  axisLabel: {
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    color: tokens.colors.textMuted,
  },
} as const;
}

export const scatterMatrixStyles = createScatterMatrixStyles();
