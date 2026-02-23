import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createFunnelStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  // Stage gradient from blue (top) through teal/cyan to green (bottom)
  const stageColors = [
    tokens.colors.series.blue,
    tokens.colors.series.cyan,
    tokens.colors.series.teal,
    tokens.colors.series.emerald,
    tokens.colors.series.green,
  ];

  return {
    ...chartTheme,
    stageColors,
    stageGap: 4,
    label: {
      fill: tokens.colors.surface,
      fontSize: 13,
      fontFamily: tokens.fonts.ui,
      fontWeight: 600,
    },
    value: {
      fill: tokens.colors.surface,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fontWeight: 400,
    },
    percentage: {
      fill: tokens.colors.surface,
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      fontWeight: 400,
      opacity: 0.85,
    },
  } as const;
}

export const funnelStyles = createFunnelStyles();
