import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createCorrelationMatrixStyles(
  tokens: ThemeTokens = defaultTokens,
  chartTheme: ChartThemeConfig = defaultChartTheme,
) {
  return {
    ...chartTheme,
    margin: { top: 80, right: 20, bottom: 20, left: 100 },

    positiveColor: tokens.colors.series.blue,
    negativeColor: tokens.colors.series.red,
    neutralColor: tokens.colors.surface,

    cellStroke: tokens.colors.border,
    cellStrokeWidth: 1,

    cellLabel: {
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      fontWeight: 600,
    },

    axisLabel: {
      fill: tokens.colors.textPrimary,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fontWeight: 500,
    },

    diagonalFill: tokens.colors.series.blue,
  } as const;
}

export const correlationMatrixStyles = createCorrelationMatrixStyles();
