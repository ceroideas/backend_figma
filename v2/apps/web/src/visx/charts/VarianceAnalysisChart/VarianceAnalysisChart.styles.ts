import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createVarianceAnalysisStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 20, right: 90, bottom: 40, left: 100 },
  bar: {
    budget: tokens.colors.textMuted,
    actual: tokens.colors.series.blue,
    favorable: tokens.colors.series.emerald,
    unfavorable: tokens.colors.series.red,
    borderRadius: 0,
    height: 14,
    gap: 3,
    opacity: 0.9,
  },
  varianceLabel: {
    favorable: tokens.colors.positive,
    unfavorable: tokens.colors.negative,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  categoryLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  legendLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
  },
  } as const;
}

export const varianceAnalysisStyles = createVarianceAnalysisStyles();
