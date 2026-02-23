import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSankeyStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 100, bottom: 24, left: 100 },
  nodeWidth: 16,
  nodePadding: 12,
  nodeColors: {
    // Column 0 - blue family
    0: [tokens.colors.series.blue, tokens.colors.series.cyan, tokens.colors.series.teal, tokens.colors.series.sky],
    // Column 1 - teal family
    1: [tokens.colors.series.teal, tokens.colors.series.cyan, tokens.colors.series.green, tokens.colors.series.rose],
    // Column 2 - emerald family
    2: [tokens.colors.series.emerald, tokens.colors.series.amber, tokens.colors.series.green, tokens.colors.series.sky],
  } as Record<number, string[]>,
  nodeStroke: tokens.colors.series.blue,
  nodeStrokeWidth: 1,
  link: {
    opacity: 0.25,
    hoverOpacity: 0.5,
  },
  label: {
    fill: tokens.colors.textPrimary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
} as const;
}

export const sankeyStyles = createSankeyStyles();
