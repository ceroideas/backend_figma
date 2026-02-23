import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createCohortRetentionStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 24, right: 60, bottom: 40, left: 48 },
    colorRange: [tokens.colors.surfaceAlt, tokens.colors.series.blue] as [string, string],
    cellRadius: 1,
    cellPadding: 2,
    cellText: {
      fill: tokens.colors.textPrimary,
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      fontWeight: 500,
    },
    rowLabel: {
      fill: tokens.colors.textSecondary,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fontWeight: 500,
    },
    colLabel: {
      fill: tokens.colors.textSecondary,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fontWeight: 500,
    },
    avgLabel: {
      fill: tokens.colors.textPrimary,
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      fontWeight: 600,
    },
  } as const;
}

export const cohortRetentionStyles = createCohortRetentionStyles();
