import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createCandlestickStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  candle: {
    bullish: tokens.colors.series.emerald,
    bearish: tokens.colors.series.red,
    wickWidth: 1,
    borderRadius: 0,
    opacity: 0.9,
  },
  volume: {
    opacity: 0.3,
  },
} as const;
}

export const candlestickStyles = createCandlestickStyles();
