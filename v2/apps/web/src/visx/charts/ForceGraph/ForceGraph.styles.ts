import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createForceGraphStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 20, right: 20, bottom: 20, left: 20 },
  groupColors: {
    0: tokens.colors.series.blue,
    1: tokens.colors.series.teal,
    2: tokens.colors.series.emerald,
  } as Record<number, string>,
  node: {
    radius: 8,
    stroke: tokens.colors.surface,
    strokeWidth: 2,
  },
  edge: {
    stroke: tokens.colors.border,
    strokeWidth: 1,
    opacity: 0.4,
  },
  label: {
    fill: tokens.colors.textSecondary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  } as const;
}

export const forceGraphStyles = createForceGraphStyles();

