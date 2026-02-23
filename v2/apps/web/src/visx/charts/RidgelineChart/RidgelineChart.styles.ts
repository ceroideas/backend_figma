import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRidgelineStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  fillColor: tokens.colors.series.blue,
  fillOpacity: 0.6,
  strokeColor: tokens.colors.series.blue,
  strokeWidth: 1.5,
  rowOverlap: 0.5,
  backgroundFill: tokens.colors.surface,
  labelColor: tokens.colors.textSecondary,
  labelFontSize: 11,
  labelFontFamily: tokens.fonts.ui,
} as const;
}

export const ridgelineStyles = createRidgelineStyles();
