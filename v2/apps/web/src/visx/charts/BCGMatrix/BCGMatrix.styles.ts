import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

import type { Quadrant } from './BCGMatrix.data';

export function createBcgStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  quadrants: {
    stars: {
      fill: tokens.colors.series.amber,
      fillOpacity: 0.06,
      label: 'Stars',
    },
    cashCows: {
      fill: tokens.colors.series.emerald,
      fillOpacity: 0.06,
      label: 'Cash Cows',
    },
    questionMarks: {
      fill: tokens.colors.series.teal,
      fillOpacity: 0.06,
      label: '?',
    },
    dogs: {
      fill: tokens.colors.series.red,
      fillOpacity: 0.06,
      label: 'Dogs',
    },
  } satisfies Record<Quadrant, { fill: string; fillOpacity: number; label: string }>,
  bubble: {
    minRadius: 8,
    maxRadius: 35,
    stroke: tokens.colors.surface,
    strokeWidth: 2,
    opacity: 0.8,
  },
  quadrantLabel: {
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textMuted,
    fontWeight: 600,
  },
  unitLabel: {
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textPrimary,
  },
  midline: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 1,
    strokeDasharray: '4 3',
    opacity: 0.4,
  },
  } as const;
}

export const bcgStyles = createBcgStyles();

