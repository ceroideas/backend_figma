import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createWardleyStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 24, bottom: 48, left: 48 },

  node: {
    fill: tokens.colors.series.blue,
    r: 7,
    strokeWidth: 2,
    stroke: tokens.colors.surface,
  },

  edge: {
    stroke: tokens.colors.border,
    strokeWidth: 1.5,
    opacity: 0.4,
  },

  stageBoundary: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 1,
    strokeDasharray: '6 4',
    opacity: 0.5,
  },

  stageLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontWeight: 600,
    fontFamily: tokens.fonts.ui,
  },

  nodeLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
    dx: 10,
    dy: 4,
  },

  axisLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  } as const;
}

export const wardleyStyles = createWardleyStyles();

