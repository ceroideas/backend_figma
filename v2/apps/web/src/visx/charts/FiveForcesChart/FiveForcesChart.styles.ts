import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

/** Color based on threat score */
export function threatColor(score: number, tokens: ThemeTokens = defaultTokens): string {
  if (score <= 2) return tokens.colors.series.emerald;
  if (score === 3) return tokens.colors.series.amber;
  return tokens.colors.series.red;
}

export function createFiveForcesStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,

  series: {
    stroke: tokens.colors.series.blue,
    fill: tokens.colors.series.blue,
  },

  fillOpacity: 0.15,
  strokeWidth: 2.5,

  ring: {
    stroke: tokens.colors.border,
    strokeOpacity: 0.6,
    fill: 'none',
  },

  axisLine: {
    stroke: tokens.colors.border,
    strokeOpacity: 0.4,
  },

  axisLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },

  scoreLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },

  centerLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  } as const;
}

export const fiveForcesStyles = createFiveForcesStyles();
