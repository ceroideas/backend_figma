import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export type CategoryKey = 'Q1' | 'Q2' | 'Q3' | 'Q4';

export function createStripStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  categories: {
    Q1: {
      color: tokens.colors.series.blue,
      label: 'Q1',
    },
    Q2: {
      color: tokens.colors.series.teal,
      label: 'Q2',
    },
    Q3: {
      color: tokens.colors.series.emerald,
      label: 'Q3',
    },
    Q4: {
      color: tokens.colors.series.amber,
      label: 'Q4',
    },
  } satisfies Record<CategoryKey, { color: string; label: string }>,
  dot: {
    radius: 4,
    opacity: 0.6,
    strokeWidth: 1,
  },
  medianLine: {
    stroke: tokens.colors.textPrimary,
    strokeDasharray: '4 3',
    strokeWidth: 1,
  },
} as const;
}

export const stripStyles = createStripStyles();
