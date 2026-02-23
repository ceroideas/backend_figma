import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createClevelandStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: {
    top: 24,
    right: 48,
    bottom: 40,
    left: 120,
  },
  line: {
    stroke: tokens.colors.series.cyan,
    strokeWidth: 2,
  },
  dot: {
    fill: tokens.colors.series.blue,
    stroke: tokens.colors.surface,
    strokeWidth: 2,
    radius: 6,
  },
  } as const;
}

export const clevelandStyles = createClevelandStyles();

