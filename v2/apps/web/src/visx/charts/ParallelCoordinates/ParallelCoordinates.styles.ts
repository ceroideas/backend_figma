import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';
import type { ParallelDatum } from './ParallelCoordinates.data';

export function createParallelStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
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
      color: tokens.colors.series.emerald,
      label: 'Category C',
    },
  } satisfies Record<ParallelDatum['category'], { color: string; label: string }>,
  line: {
    strokeWidth: 2,
    opacity: 0.5,
    hoverOpacity: 1,
    hoverStrokeWidth: 3,
  },
  axis: {
    ...chartTheme.axis,
    stroke: tokens.colors.border,
    strokeWidth: 1,
    labelFontSize: 12,
    labelFontFamily: tokens.fonts.ui,
    labelColor: tokens.colors.textPrimary,
    labelOffset: 16,
  },
  tick: {
    stroke: tokens.colors.border,
    strokeWidth: 1,
    length: 6,
  },
} as const;
}

export const parallelStyles = createParallelStyles();
