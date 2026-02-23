import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createStakeholderMapChartStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 20, bottom: 48, left: 48 },
  quadrantFills: {
    monitor: tokens.colors.series.cyan + '0A',
    keepInformed: tokens.colors.series.teal + '0F',
    keepSatisfied: tokens.colors.series.amber + '0F',
    manageClosely: tokens.colors.series.amber + '18',
  },
  quadrantLabels: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textMuted,
    fontWeight: 600 as const,
  },
  midpointLine: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 1,
    strokeDasharray: '4 3',
    opacity: 0.5,
  },
  bubble: {
    stroke: tokens.colors.surface,
    strokeWidth: 1.5,
    color: tokens.colors.series.blue,
    hoverStrokeWidth: 2.5,
    opacity: 0.85,
  },
  label: {
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
  },
  axisLabel: {
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
    fontWeight: 500 as const,
  },
  } as const;
}

export const stakeholderMapChartStyles = createStakeholderMapChartStyles();
