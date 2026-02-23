import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createDuPontStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 24, bottom: 24, left: 24 },
  node: {
    width: 140,
    height: 56,
    radius: 8,
    strokeWidth: 0,
  },
  link: {
    stroke: tokens.colors.series.cyan,
    strokeWidth: 1.5,
    opacity: 0.6,
  },
  levelColors: [
    tokens.colors.series.blue,
    tokens.colors.series.teal,
    tokens.colors.series.cyan,
  ],
  label: {
    fill: tokens.colors.surface,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  valueLabel: {
    fill: tokens.colors.surface,
    fontSize: 16,
    fontFamily: tokens.fonts.ui,
    fontWeight: 700,
  },
  formulaLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
  } as const;
}

export const dupontStyles = createDuPontStyles();
