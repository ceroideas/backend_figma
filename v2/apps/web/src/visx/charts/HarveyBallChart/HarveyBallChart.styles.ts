import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createHarveyBallStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 48, right: 20, bottom: 20, left: 140 },
  ball: {
    radius: 14,
    fillColor: tokens.colors.series.blue,
    emptyColor: tokens.colors.borderLight,
    strokeColor: tokens.colors.series.blue,
    strokeWidth: 1.5,
  },
  cell: {
    /** Horizontal spacing between ball centres */
    colSpacing: 80,
    /** Vertical spacing between ball centres */
    rowSpacing: 40,
  },
  rowLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500 as const,
  },
  columnHeader: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600 as const,
  },
} as const;
}

export const harveyBallStyles = createHarveyBallStyles();
