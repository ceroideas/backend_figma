import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSemiCircleStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  fillColor: tokens.colors.series.blue,
  backgroundArcColor: tokens.colors.borderLight,
  centerLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 40,
    fontFamily: tokens.fonts.ui,
    fontWeight: 700,
  },
  centerSub: {
    fill: tokens.colors.textSecondary,
    fontSize: 13,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
} as const;
}

export const semiCircleStyles = createSemiCircleStyles();
