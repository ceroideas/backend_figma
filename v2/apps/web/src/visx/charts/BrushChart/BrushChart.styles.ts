import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createBrushStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 16, right: 20, bottom: 28, left: 48 },
  brushMargin: { top: 4, right: 20, bottom: 24, left: 48 },
  brushHeight: 48,
  gapBetween: 14,

  // Main chart colors
  lineColor: tokens.colors.series.blue,
  lineWidth: 2.5,
  gradientFrom: tokens.colors.series.blue,
  gradientFromOpacity: 0.18,
  gradientTo: tokens.colors.series.blue,
  gradientToOpacity: 0.01,

  // Mini brush chart colors
  brushLineColor: tokens.colors.series.cyan,
  brushLineOpacity: 0.6,
  brushGradientFrom: tokens.colors.series.cyan,
  brushGradientFromOpacity: 0.15,
  brushGradientTo: tokens.colors.series.cyan,
  brushGradientToOpacity: 0.01,

  // Brush selection
  brushSelectionFill: `${tokens.colors.series.blue}18`,
  brushSelectionStroke: tokens.colors.series.blue,
  brushHandleColor: tokens.colors.series.blue,

  // Dot styling
  dotRadius: 0,
  dotColor: tokens.colors.series.blue,
  dotStroke: tokens.colors.surface,
  dotStrokeWidth: 0,

  // Crosshair
  crosshairColor: tokens.colors.series.blue,
  crosshairDash: '3,3',
} as const;
}

export const brushStyles = createBrushStyles();
