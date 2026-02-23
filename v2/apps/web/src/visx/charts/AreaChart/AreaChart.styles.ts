import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createAreaStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  lineColor: tokens.colors.series.blue,
  lineWidth: 2.5,
  areaFill: 'url(#area-gradient)',
  gradientFrom: tokens.colors.series.blue,
  gradientFromOpacity: 0.18,
  gradientTo: tokens.colors.series.blue,
  gradientToOpacity: 0.01,
} as const;
}

export const areaStyles = createAreaStyles();
