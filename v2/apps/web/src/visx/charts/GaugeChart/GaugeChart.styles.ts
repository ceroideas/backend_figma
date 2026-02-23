import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createGaugeStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  zoneColors: {
    poor: tokens.colors.series.red,
    fair: tokens.colors.series.amber,
    good: tokens.colors.series.emerald,
  },
  needle: {
    stroke: tokens.colors.textPrimary,
    strokeWidth: 2,
    fill: tokens.colors.textPrimary,
  },
  centerLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 32,
    fontFamily: tokens.fonts.ui,
    fontWeight: 700,
  },
  subLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
  tick: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 1,
    labelFill: tokens.colors.textMuted,
    labelFontSize: 11,
    labelFontFamily: tokens.fonts.ui,
  },
  arc: {
    strokeWidth: 0,
  },
} as const;
}

export const gaugeStyles = createGaugeStyles();
