import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';
import type { TeamKey } from './BumpChart.data';

export function createBumpStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  series: {
    alpha: {
      color: tokens.colors.series.blue,
      label: 'Alpha',
    },
    beta: {
      color: tokens.colors.series.teal,
      label: 'Beta',
    },
    gamma: {
      color: tokens.colors.series.emerald,
      label: 'Gamma',
    },
    delta: {
      color: tokens.colors.series.amber,
      label: 'Delta',
    },
    epsilon: {
      color: tokens.colors.series.violet,
      label: 'Epsilon',
    },
    zeta: {
      color: tokens.colors.series.orange,
      label: 'Zeta',
    },
  } satisfies Record<TeamKey, { color: string; label: string }>,
  strokeWidth: 2.5,
  dotRadius: 4,
  dotStroke: tokens.colors.surface,
  dotStrokeWidth: 2,
  legend: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    textColor: tokens.colors.textSecondary,
    dotSize: 8,
    gap: 20,
  },
} as const;
}

export const bumpStyles = createBumpStyles();
