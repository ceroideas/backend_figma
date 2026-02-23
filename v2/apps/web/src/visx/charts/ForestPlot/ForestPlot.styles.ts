import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createForestStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 24, bottom: 40, left: 140 },
  ciLineColor: tokens.colors.series.blue,
  ciLineWidth: 2,
  squareFill: tokens.colors.series.blue,
  squareMinSize: 6,
  squareMaxSize: 18,
  diamondFill: tokens.colors.series.teal,
  diamondStroke: tokens.colors.series.blue,
  diamondStrokeWidth: 1.5,
  nullLineColor: tokens.colors.textMuted,
  nullLineWidth: 1,
  nullLineDash: '4 3',
  labelFontSize: 11,
  labelFontFamily: tokens.fonts.ui,
  labelColor: tokens.colors.textPrimary,
  } as const;
}

export const forestStyles = createForestStyles();

