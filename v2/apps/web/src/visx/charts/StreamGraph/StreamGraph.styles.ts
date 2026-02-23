import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createStreamStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  genreColors: {
    Pop: tokens.colors.series.blue,
    Rock: tokens.colors.series.red,
    'Hip-Hop': tokens.colors.series.amber,
    Electronic: tokens.colors.series.violet,
    Jazz: tokens.colors.series.emerald,
  },
  layerOpacity: 0.85,
  layerHoverOpacity: 1,
  strokeWidth: 1.5,
  strokeColor: tokens.colors.surface,
} as const;
}

export const streamStyles = createStreamStyles();
