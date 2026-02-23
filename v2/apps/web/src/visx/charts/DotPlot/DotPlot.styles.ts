import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createDotPlotStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 32, right: 20, bottom: 40, left: 90 },
  dotPlot: {
    dot2023Color: tokens.colors.series.cyan,
    dot2024Color: tokens.colors.series.blue,
    dotRadius: 5,
    lineColor: tokens.colors.border,
    lineWidth: 1,
    rowGuideColor: tokens.colors.borderLight,
  },
} as const;
}

export const dotPlotStyles = createDotPlotStyles();
