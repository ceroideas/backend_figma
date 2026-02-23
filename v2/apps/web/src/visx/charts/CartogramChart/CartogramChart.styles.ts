import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createCartogramStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  colorRange: [
    tokens.colors.borderLight,
    tokens.colors.series.green,
    tokens.colors.series.cyan,
    tokens.colors.series.teal,
    tokens.colors.series.blue,
  ] as string[],
  hexStroke: tokens.colors.surface,
  hexStrokeWidth: 2,
  /** Value at which label switches from dark to light text */
  labelBreakpoint: 2,
  labelDark: {
    fill: tokens.colors.textPrimary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  labelLight: {
    fill: tokens.colors.surface,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  legendLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
} as const;
}

export const cartogramStyles = createCartogramStyles();
