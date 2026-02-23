import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createFactorAttributionStyles(
  tokens: ThemeTokens = defaultTokens,
  chartTheme: ChartThemeConfig = defaultChartTheme,
) {
  return {
    ...chartTheme,
    margin: { top: 24, right: 80, bottom: 40, left: 100 },

    factorColors: [
      tokens.colors.series.blue,
      tokens.colors.series.teal,
      tokens.colors.series.cyan,
      tokens.colors.series.emerald,
      tokens.colors.series.amber,
      tokens.colors.series.violet,
      tokens.colors.series.orange,
      tokens.colors.series.pink,
    ],

    positiveColor: tokens.colors.positive,
    negativeColor: tokens.colors.negative,

    totalBar: {
      fill: tokens.colors.series.blue,
      fillOpacity: 0.85,
      strokeWidth: 2,
      stroke: tokens.colors.series.blue,
    },

    barHeight: 24,
    barGap: 6,
    barRadius: 2,

    zeroLine: {
      stroke: tokens.colors.textMuted,
      strokeWidth: 1,
    },

    valueLabel: {
      fill: tokens.colors.textSecondary,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fontWeight: 600,
    },

    factorLabel: {
      fill: tokens.colors.textPrimary,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fontWeight: 500,
    },
  } as const;
}

export const factorAttributionStyles = createFactorAttributionStyles();
