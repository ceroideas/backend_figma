import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createDotStripStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: {
    top: 24,
    right: 20,
    bottom: 40,
    left: 100,
  },
  dot: {
    radius: 4,
    colors: [
      tokens.colors.series.blue,
      tokens.colors.series.teal,
      tokens.colors.series.amber,
    ] as readonly string[],
  },
  mean: {
    size: 8,
    fill: tokens.colors.series.red,
    strokeWidth: 2,
  },
  } as const;
}

export const dotStripStyles = createDotStripStyles();

