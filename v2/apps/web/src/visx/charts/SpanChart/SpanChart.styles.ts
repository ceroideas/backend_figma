import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSpanStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 20, bottom: 40, left: 80 },
  span: {
    barColor: tokens.colors.series.teal,
    barOpacity: 0.4,
    strokeColor: tokens.colors.series.teal,
    strokeWidth: 1,
    avgDotColor: tokens.colors.series.blue,
    avgDotRadius: 5,
    tickColor: tokens.colors.series.teal,
    tickWidth: 1.5,
    tickHeight: 10,
  },
} as const;
}

export const spanStyles = createSpanStyles();
