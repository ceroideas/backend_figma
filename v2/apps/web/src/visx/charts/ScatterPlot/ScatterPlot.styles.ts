import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export type CategoryKey = 'A' | 'B' | 'C';

export function createScatterStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  categories: {
    A: {
      color: tokens.colors.series.blue,
      label: 'Category A',
    },
    B: {
      color: tokens.colors.series.teal,
      label: 'Category B',
    },
    C: {
      color: tokens.colors.series.green,
      label: 'Category C',
    },
  } satisfies Record<CategoryKey, { color: string; label: string }>,
  dot: {
    opacity: 0.7,
    minRadius: 4,
    maxRadius: 16,
    stroke: tokens.colors.surface,
    strokeWidth: 1,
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

export const scatterStyles = createScatterStyles();
