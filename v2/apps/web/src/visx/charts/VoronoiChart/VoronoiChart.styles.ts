import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export type VoronoiCategoryKey = 'Alpha' | 'Beta' | 'Gamma' | 'Delta';

export function createVoronoiStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  categories: {
    Alpha: {
      color: tokens.colors.series.blue,
      label: 'Alpha',
    },
    Beta: {
      color: tokens.colors.series.teal,
      label: 'Beta',
    },
    Gamma: {
      color: tokens.colors.series.emerald,
      label: 'Gamma',
    },
    Delta: {
      color: tokens.colors.series.amber,
      label: 'Delta',
    },
  } satisfies Record<VoronoiCategoryKey, { color: string; label: string }>,
  cell: {
    fillOpacity: 0.3,
    hoverFillOpacity: 0.6,
    stroke: tokens.colors.surface,
    strokeWidth: 2,
  },
  dot: {
    radius: 3,
    strokeWidth: 1,
    stroke: tokens.colors.surface,
  },
  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    textColor: tokens.colors.textSecondary,
    dotSize: 8,
    gap: 20,
  },
} as const;
}

export const voronoiStyles = createVoronoiStyles();
