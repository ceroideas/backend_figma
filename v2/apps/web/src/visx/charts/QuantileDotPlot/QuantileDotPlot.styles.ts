import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createQuantileDotStyles(
  tokens: ThemeTokens = defaultTokens,
  chartTheme: ChartThemeConfig = defaultChartTheme,
) {
  return {
    ...chartTheme,
    margin: { top: 16, right: 16, bottom: 16, left: 16 },
    filledColor: tokens.colors.series.blue,
    emptyColor: tokens.colors.border,
    emptyOpacity: 0.35,
    dotGap: 3,
    scenarioGap: 32,
    title: {
      fontSize: 14,
      fontWeight: 600 as const,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.textPrimary,
    },
    probability: {
      fontSize: 28,
      fontWeight: 700 as const,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.series.blue,
    },
    subtitle: {
      fontSize: 11,
      fontWeight: 400 as const,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.textMuted,
    },
  } as const;
}

export const quantileDotStyles = createQuantileDotStyles();
