import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createCapitalStructureStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 24, right: 56, bottom: 40, left: 56 },
    bar: {
      borderRadius: 0,
      opacity: 0.9,
    },
    series: {
      seniorDebt: tokens.colors.series.blue,
      subDebt: tokens.colors.series.teal,
      preferredEquity: tokens.colors.series.emerald,
      commonEquity: tokens.colors.series.green,
    },
    ratioLine: {
      stroke: tokens.colors.series.amber,
      strokeWidth: 2.5,
    },
    ratioDot: {
      fill: tokens.colors.series.amber,
      radius: 4,
      stroke: tokens.colors.surface,
      strokeWidth: 2,
    },
    leftAxis: {
      color: tokens.colors.textMuted,
    },
    rightAxis: {
      color: tokens.colors.series.amber,
    },
    legend: {
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      textColor: tokens.colors.textSecondary,
      dotSize: 8,
      gap: 16,
    },
  } as const;
}

export const capitalStructureStyles = createCapitalStructureStyles();
