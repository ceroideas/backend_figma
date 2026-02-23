import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createEcdfStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: {
    top: 24,
    right: 24,
    bottom: 40,
    left: 56,
  },
  line: {
    color: tokens.colors.series.blue,
    strokeWidth: 2,
  },
  dot: {
    radius: 3,
    color: tokens.colors.series.blue,
    opacity: 0.8,
  },
  reference: {
    color: tokens.colors.textMuted,
    strokeWidth: 1,
    strokeDasharray: '4 3',
    opacity: 0.5,
  },
  } as const;
}

export const ecdfStyles = createEcdfStyles();

