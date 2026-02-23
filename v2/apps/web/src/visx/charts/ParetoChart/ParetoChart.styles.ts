import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createParetoStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: {
    top: 24,
    right: 56,
    bottom: 56,
    left: 48,
  },
  bar: {
    fill: tokens.colors.series.blue,
    hoverFill: tokens.colors.series.teal,
    borderRadius: 0,
  },
  line: {
    stroke: tokens.colors.series.red,
    strokeWidth: 2,
  },
  dot: {
    fill: tokens.colors.series.red,
    radius: 3.5,
  },
  threshold: {
    stroke: tokens.colors.textMuted,
    strokeDasharray: '4 3',
  },
  } as const;
}

export const paretoStyles = createParetoStyles();

