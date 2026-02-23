import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createArcDiagramStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,

  margin: { top: 40, right: 32, bottom: 64, left: 32 },

  groupColors: [
    tokens.colors.series.blue,
    tokens.colors.series.teal,
    tokens.colors.series.emerald,
  ],

  arc: {
    strokeOpacity: 0.3,
    strokeOpacityHover: 0.8,
    /** Weight-proportional stroke width: weight * factor, clamped 1-3 */
    minStrokeWidth: 1,
    maxStrokeWidth: 3,
  },

  node: {
    radius: 6,
    stroke: tokens.colors.surface,
    strokeWidth: 2,
  },

  label: {
    rotation: -45,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
  },

  baseline: {
    stroke: tokens.colors.border,
    strokeWidth: 1,
  },
} as const;
}

export const arcDiagramStyles = createArcDiagramStyles();
