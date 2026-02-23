import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createReturnDistributionStyles(
  tokens: ThemeTokens = defaultTokens,
  chartTheme: ChartThemeConfig = defaultChartTheme,
) {
  return {
    ...chartTheme,
    margin: { top: 24, right: 140, bottom: 40, left: 52 },

    bar: {
      fill: tokens.colors.series.blue,
      fillOpacity: 0.7,
      stroke: tokens.colors.series.blue,
      strokeOpacity: 1,
      strokeWidth: 1,
    },

    normalCurve: {
      stroke: tokens.colors.series.teal,
      strokeWidth: 2.5,
      fill: 'none',
    },

    varLine: {
      stroke: tokens.colors.series.red,
      strokeWidth: 1.5,
      strokeDasharray: '6 4',
    },

    cvarLine: {
      stroke: tokens.colors.series.red,
      strokeWidth: 1.5,
      strokeDasharray: '2 3',
    },

    zeroLine: {
      stroke: tokens.colors.textMuted,
      strokeWidth: 1,
      strokeDasharray: '4 3',
    },

    statsBox: {
      bg: tokens.colors.surface,
      border: tokens.colors.border,
      textColor: tokens.colors.textPrimary,
      labelColor: tokens.colors.textMuted,
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
    },
  } as const;
}

export const returnDistributionStyles = createReturnDistributionStyles();
