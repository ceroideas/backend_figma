import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createAlluvialStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 40, right: 80, bottom: 24, left: 80 },
  nodeWidth: 15,
  nodePadding: 14,
  nodeColors: {
    Enterprise: tokens.colors.series.blue,      // #014d64
    Premium: tokens.colors.series.teal,          // #01a2d9
    Basic: tokens.colors.series.emerald,         // #3a9a6e
    Free: tokens.colors.series.cyan,             // #6794a7
    Churned: tokens.colors.series.red,           // #c15a50
  } as Record<string, string>,
  nodeStroke: {
    Enterprise: tokens.colors.gradients.blue[1],
    Premium: tokens.colors.gradients.teal[1],
    Basic: tokens.colors.gradients.emerald[1],
    Free: tokens.colors.series.cyan,
    Churned: tokens.colors.negative,
  } as Record<string, string>,
  nodeStrokeWidth: 1,
  ribbon: {
    opacity: 0.3,
    hoverOpacity: 0.5,
  },
  label: {
    fill: tokens.colors.textPrimary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  header: {
    fill: tokens.colors.textSecondary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
} as const;
}

export const alluvialStyles = createAlluvialStyles();
