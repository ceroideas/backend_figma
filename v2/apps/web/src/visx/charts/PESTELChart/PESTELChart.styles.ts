import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

/** Bar color based on impact score */
export function impactColor(score: number, tokens: ThemeTokens = defaultTokens): string {
  if (score <= 3) return tokens.colors.series.emerald;
  if (score <= 6) return tokens.colors.series.amber;
  return tokens.colors.series.red;
}

export function createPESTELStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 20, bottom: 40, left: 110 },

  bar: {
    height: 24,
    gap: 16,
    radius: 2,
    opacity: 0.85,
  },

  categoryLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },

  subFactorLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },

  scoreLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },

  ratingLabel: {
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },

  ratingColors: {
    Low: tokens.colors.series.emerald,
    Medium: tokens.colors.series.amber,
    High: tokens.colors.series.red,
  },

  axisLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  } as const;
}

export const pestelStyles = createPESTELStyles();
