import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSymbolMapStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  bubble: {
    fill: tokens.colors.series.blue,
    opacity: 0.5,
    stroke: tokens.colors.series.blue,
    strokeOpacity: 1,
    strokeWidth: 1,
    minRadius: 4,
    maxRadius: 25,
  },
  background: {
    fill: tokens.colors.surface,
    stroke: tokens.colors.border,
    strokeWidth: 1,
  },
  referenceLines: {
    stroke: tokens.colors.border,
    strokeOpacity: 0.2,
    strokeWidth: 0.5,
  },
  label: {
    fill: tokens.colors.textSecondary,
    fontSize: 8,
    fontFamily: tokens.fonts.ui,
    populationThreshold: 12,
  },
  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    textColor: tokens.colors.textSecondary,
    bubbleStroke: tokens.colors.series.blue,
    bubbleStrokeWidth: 1,
    bubbleFill: 'none',
    gap: 16,
  },
} as const;
}

export const symbolMapStyles = createSymbolMapStyles();
