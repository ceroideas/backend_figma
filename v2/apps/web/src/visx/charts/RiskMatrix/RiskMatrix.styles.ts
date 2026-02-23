import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

/**
 * Returns a risk color based on the L x I score (1-25).
 *  1-5   emerald  (low)
 *  6-10  teal/green (moderate-low)
 * 11-15  amber    (moderate)
 * 16-20  orange   (high)
 * 21-25  red      (critical)
 */
export function riskColor(score: number, tokens: ThemeTokens = defaultTokens): string {
  if (score <= 5) return tokens.colors.series.emerald;
  if (score <= 10) return tokens.colors.series.green;
  if (score <= 15) return tokens.colors.series.amber;
  if (score <= 20) return tokens.colors.series.orange;
  return tokens.colors.series.red;
}

export function createRiskMatrixStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 20, bottom: 56, left: 80 },
  cellRadius: 2,
  cellPadding: 2,
  dot: {
    radius: 5,
    fill: tokens.colors.surface,
    stroke: tokens.colors.textPrimary,
    strokeWidth: 1.5,
  },
  riskLabel: {
    fontSize: 8.5,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textPrimary,
    fontWeight: 600,
  },
  axisLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  axisTitle: {
    fill: tokens.colors.textSecondary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  } as const;
}

export const riskMatrixStyles = createRiskMatrixStyles();

