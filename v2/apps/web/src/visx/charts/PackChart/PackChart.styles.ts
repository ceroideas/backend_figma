import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createPackStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  categoryColors: {
    Frontend: tokens.colors.series.blue,
    Backend: tokens.colors.series.teal,
    Data: tokens.colors.series.green,
    Mobile: tokens.colors.series.violet,
  } as Record<string, string>,
  leafOpacity: 0.8,
  leafOpacityHover: 1.0,
  groupStroke: tokens.colors.border,
  groupStrokeWidth: 1,
  groupStrokeDasharray: '3,3',
  groupFill: 'none',
  textColorLight: tokens.colors.surface,
  textColorDark: tokens.colors.textPrimary,
  fontSize: 11,
  fontFamily: tokens.fonts.ui,
  fontWeight: 600,
  minCircleRadiusForLabel: 20,
} as const;
}

export const packStyles = createPackStyles();
