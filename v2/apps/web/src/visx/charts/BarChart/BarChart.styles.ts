import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createBarStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  bar: {
    primary: tokens.colors.series.blue,
    secondary: tokens.colors.series.teal,
    gap: 4,
    borderRadius: 0,
  },
} as const;
}

export const barStyles = createBarStyles();
