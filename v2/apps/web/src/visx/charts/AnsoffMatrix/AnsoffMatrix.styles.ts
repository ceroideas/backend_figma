import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createAnsoffStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  riskColors: {
    1: tokens.colors.series.emerald,
    2: tokens.colors.series.amber,
    3: tokens.colors.series.orange,
    4: tokens.colors.series.red,
  } as Record<number, string>,
  cellFillOpacity: 0.08,
  cellRadius: 6,
  gap: 6,
  header: {
    fontSize: 13,
    fontWeight: 700 as const,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textPrimary,
  },
  description: {
    fontSize: 10,
    fontWeight: 400 as const,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
  },
  axisLabel: {
    fontSize: 11,
    fontWeight: 600 as const,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textMuted,
  },
  badge: {
    fontSize: 9,
    fontWeight: 600 as const,
    fontFamily: tokens.fonts.ui,
    height: 16,
    paddingX: 6,
    radius: 3,
  },
  } as const;
}

export const ansoffStyles = createAnsoffStyles();

