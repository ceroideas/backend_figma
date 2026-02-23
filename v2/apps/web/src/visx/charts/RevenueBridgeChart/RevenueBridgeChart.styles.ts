import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRevenueBridgeStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 20, bottom: 52, left: 52 },
  bar: {
    positiveColor: tokens.colors.series.emerald,
    negativeColor: tokens.colors.series.red,
    totalColor: tokens.colors.series.blue,
    barRadius: 0,
    barOpacity: 0.9,
  },
  connector: {
    stroke: tokens.colors.textMuted,
    strokeDasharray: '3,3',
    strokeWidth: 1,
  },
  label: {
    valueColor: tokens.colors.textPrimary,
    pctColor: tokens.colors.textMuted,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
  },
  } as const;
}

export const revenueBridgeStyles = createRevenueBridgeStyles();
