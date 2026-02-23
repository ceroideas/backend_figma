import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createComboStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 56, bottom: 40, left: 56 },
  bar: {
    fill: tokens.colors.series.teal,
    opacity: 0.8,
    borderRadius: 0,
  },
  line: {
    stroke: tokens.colors.series.red,
    strokeWidth: 2.5,
  },
  dot: {
    fill: tokens.colors.series.red,
    radius: 4,
    stroke: tokens.colors.surface,
    strokeWidth: 2,
  },
  leftAxis: {
    color: tokens.colors.series.teal,
  },
  rightAxis: {
    color: tokens.colors.series.red,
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

export const comboStyles = createComboStyles();
