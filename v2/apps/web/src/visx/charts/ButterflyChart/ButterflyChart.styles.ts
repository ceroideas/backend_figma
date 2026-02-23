import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createButterflyStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: {
    top: 24,
    right: 48,
    bottom: 40,
    left: 48,
  },
  bar: {
    male: tokens.colors.series.blue,
    female: tokens.colors.series.pink,
    borderRadius: 0,
    gap: 2,
  },
  centerLabel: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textPrimary,
  },
  } as const;
}

export const butterflyStyles = createButterflyStyles();

