import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRACIMatrixStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 56, right: 20, bottom: 20, left: 140 },
  cellColors: {
    R: tokens.colors.series.blue,
    A: tokens.colors.series.amber,
    C: tokens.colors.series.teal,
    I: tokens.colors.series.cyan + '60',
  } as Record<string, string>,
  cellTextColors: {
    R: tokens.colors.surface,
    A: tokens.colors.surface,
    C: tokens.colors.surface,
    I: tokens.colors.textPrimary,
  } as Record<string, string>,
  cellPadding: 2,
  cellText: {
    fontSize: 13,
    fontFamily: tokens.fonts.ui,
    fontWeight: 700 as const,
  },
  rowLabel: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
    fontWeight: 400 as const,
  },
  colLabel: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
    fontWeight: 600 as const,
  },
  headerLabel: {
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
    fontWeight: 600 as const,
  },
  legend: {
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    color: tokens.colors.textSecondary,
    dotSize: 10,
    itemGap: 12,
  },
  } as const;
}

export const raciMatrixStyles = createRACIMatrixStyles();
