import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createAdjacencyStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 80, right: 20, bottom: 20, left: 110 },
  emptyColor: tokens.colors.surfaceAlt,
  lowColor: tokens.colors.border,
  highColor: tokens.colors.series.blue,
  cellPadding: 1,
  cellRadius: 2,
  axisLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  headerLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  valueText: {
    fillLight: tokens.colors.surface,
    fillDark: tokens.colors.textSecondary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  } as const;
}

export const adjacencyStyles = createAdjacencyStyles();

