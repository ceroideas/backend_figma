import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createStakeholderMapStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 20, bottom: 48, left: 48 },
  quadrantFills: {
    monitor: tokens.colors.series.cyan + '0F',       // low power, low interest
    keepInformed: tokens.colors.series.teal + '0F',   // low power, high interest
    keepSatisfied: tokens.colors.series.amber + '0F',  // high power, low interest
    manageClosely: tokens.colors.series.red + '0F',    // high power, high interest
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
  dot: {
    radius: 6,
    stroke: tokens.colors.surface,
    strokeWidth: 1.5,
    color: tokens.colors.series.blue,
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
  gap: 0,
  } as const;
}

export const stakeholderMapStyles = createStakeholderMapStyles();

