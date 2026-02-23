import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createDendrogramStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 28, right: 20, bottom: 64, left: 20 },
  link: {
    stroke: tokens.colors.border,
    strokeWidth: 1.5,
  },
  node: {
    root: {
      fill: tokens.colors.accent,
      radius: 8,
    },
    category: {
      fill: tokens.colors.series.blue,
      radius: 6,
    },
    leaf: {
      fill: tokens.colors.series.teal,
      radius: 4,
    },
  },
  label: {
    category: {
      fill: tokens.colors.textPrimary,
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      fontWeight: 600,
    },
    leaf: {
      fill: tokens.colors.textSecondary,
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      fontWeight: 400,
    },
  },
} as const;
}

export const dendrogramStyles = createDendrogramStyles();
