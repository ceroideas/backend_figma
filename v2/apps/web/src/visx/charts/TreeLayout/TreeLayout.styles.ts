import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createTreeStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 40, right: 40, bottom: 40, left: 40 },
  nodeRadius: 8,
  nodeFill: tokens.colors.series.blue,
  nodeStroke: tokens.colors.surface,
  nodeStrokeWidth: 2,
  link: {
    stroke: tokens.colors.series.cyan,
    strokeWidth: 1.5,
    opacity: 0.6,
  },
  label: {
    fill: tokens.colors.textPrimary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  roleLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
  levelColors: [
    tokens.colors.series.blue,
    tokens.colors.series.teal,
    tokens.colors.series.emerald,
    tokens.colors.series.amber,
  ],
  } as const;
}

export const treeStyles = createTreeStyles();

