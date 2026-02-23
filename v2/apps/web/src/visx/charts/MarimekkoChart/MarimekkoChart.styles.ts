import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createMarimekkoStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 20, bottom: 56, left: 20 },
  cell: {
    stroke: tokens.colors.surface,
    strokeWidth: 1,
    borderRadius: 0,
  },
  series: {
    companyA: tokens.colors.series.blue,
    companyB: tokens.colors.series.teal,
    companyC: tokens.colors.series.emerald,
    others: tokens.colors.series.cyan,
  } as Record<string, string>,
  regionLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  cellLabel: {
    fill: tokens.colors.surface,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    itemSpacing: 16,
    dotSize: 8,
  },
} as const;
}

export const marimekkoStyles = createMarimekkoStyles();
