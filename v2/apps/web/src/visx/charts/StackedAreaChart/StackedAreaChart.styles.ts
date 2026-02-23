import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createStackedAreaStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  layers: {
    direct: {
      fill: tokens.colors.series.blue,
      opacity: 0.7,
    },
    organic: {
      fill: tokens.colors.series.teal,
      opacity: 0.7,
    },
    social: {
      fill: tokens.colors.series.green,
      opacity: 0.7,
    },
    referral: {
      fill: tokens.colors.series.amber,
      opacity: 0.7,
    },
  },
  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    color: tokens.colors.textPrimary,
    spacing: 16,
  },
  crosshair: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 1,
    strokeDasharray: '4,4',
    opacity: 0.6,
  },
} as const;
}

export const stackedAreaStyles = createStackedAreaStyles();
