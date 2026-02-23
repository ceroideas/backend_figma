import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createImpactEffortStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 20, bottom: 56, left: 56 },

  quadrantFills: {
    quickWins: tokens.colors.series.emerald,
    majorProjects: tokens.colors.series.amber,
    fillIns: tokens.colors.series.cyan,
    avoid: tokens.colors.series.red,
  },

  quadrantOpacity: 0.08,

  quadrantLabels: {
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textMuted,
    fontWeight: 600,
  },

  midpointLine: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 1,
    strokeDasharray: '4 3',
    opacity: 0.4,
  },

  bubble: {
    minRadius: 8,
    maxRadius: 30,
    stroke: tokens.colors.surface,
    strokeWidth: 2,
    opacity: 0.85,
  },

  bubbleColor: tokens.colors.series.blue,

  nameLabel: {
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textPrimary,
  },

  axisLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  } as const;
}

export const impactEffortStyles = createImpactEffortStyles();
