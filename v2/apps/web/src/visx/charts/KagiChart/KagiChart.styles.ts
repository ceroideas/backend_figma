import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createKagiStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  yang: {
    color: tokens.colors.series.blue,
    strokeWidth: 3,
    label: 'Yang (bullish)',
  },
  yin: {
    color: tokens.colors.series.red,
    strokeWidth: 1,
    label: 'Yin (bearish)',
  },
  connector: {
    strokeWidth: 1,
  },
  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    textColor: tokens.colors.textSecondary,
    dotSize: 8,
    gap: 20,
  },
} as const;
}

export const kagiStyles = createKagiStyles();
