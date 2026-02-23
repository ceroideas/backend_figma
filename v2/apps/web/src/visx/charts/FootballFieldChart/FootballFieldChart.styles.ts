import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createFootballFieldStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 24, right: 24, bottom: 40, left: 160 },
    bar: {
      height: 24,
      borderRadius: 2,
      opacity: 0.85,
    },
    midpoint: {
      radius: 5,
      stroke: tokens.colors.surface,
      strokeWidth: 2,
    },
    referenceLine: {
      stroke: tokens.colors.series.amber,
      strokeWidth: 2,
      strokeDasharray: '6,4',
    },
    label: {
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      color: tokens.colors.textSecondary,
      valueColor: tokens.colors.textPrimary,
    },
    series: {
      dcf: tokens.colors.series.blue,
      comps: tokens.colors.series.teal,
      precedent: tokens.colors.series.cyan,
      lbo: tokens.colors.series.emerald,
      range52: tokens.colors.series.violet,
      analyst: tokens.colors.series.orange,
    },
    legend: {
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      textColor: tokens.colors.textSecondary,
      dotSize: 8,
      gap: 20,
    },
  } as const;
}

export const footballFieldStyles = createFootballFieldStyles();
