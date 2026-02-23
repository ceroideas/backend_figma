import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';
import type { GroupKey } from './NetworkGraph.data';

export function createNetworkStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 20, right: 20, bottom: 20, left: 20 },

  groups: {
    0: {
      color: tokens.colors.series.blue,
      label: 'Engineering',
    },
    1: {
      color: tokens.colors.series.teal,
      label: 'Design',
    },
    2: {
      color: tokens.colors.series.emerald,
      label: 'Marketing',
    },
    3: {
      color: tokens.colors.series.amber,
      label: 'Leadership',
    },
  } satisfies Record<GroupKey, { color: string; label: string }>,

  edge: {
    stroke: tokens.colors.border,
    opacity: 0.3,
    highlightOpacity: 0.7,
    dimOpacity: 0.08,
    minWidth: 0.5,
    maxWidth: 2,
  },

  node: {
    stroke: tokens.colors.surface,
    strokeWidth: 2,
    minRadius: 4,
    maxRadius: 10,
    hoverStrokeWidth: 3,
  },

  label: {
    fill: tokens.colors.textSecondary,
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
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

export const networkStyles = createNetworkStyles();
