import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createMergerConsequencesStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 32, right: 20, bottom: 48, left: 48 },
  bar: {
    colors: {
      acquirerStandalone: tokens.colors.series.blue,
      proForma: tokens.colors.series.teal,
    } as Record<string, string>,
    borderRadius: 0,
    innerPadding: 0.15,
  },
  changeLabel: {
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600 as const,
    positiveColor: tokens.colors.series.emerald,
    negativeColor: tokens.colors.series.red,
  },
  metricValue: {
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textMuted,
  },
  legend: {
    itemGap: 16,
    dotSize: 8,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    color: tokens.colors.textSecondary,
  },
  } as const;
}

export const mergerConsequencesStyles = createMergerConsequencesStyles();
