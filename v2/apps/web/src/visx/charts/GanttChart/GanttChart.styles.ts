import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createGanttStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 40, right: 20, bottom: 20, left: 130 },
  phaseColors: {
    Planning: tokens.colors.series.blue,
    Development: tokens.colors.series.teal,
    Launch: tokens.colors.series.emerald,
  } as Record<string, string>,
  bar: {
    height: 18,
    opacity: 0.8,
    progressOpacity: 1.0,
    borderRadius: 0,
  },
  row: {
    spacing: 28,
  },
  milestone: {
    size: 8,
  },
  todayLine: {
    stroke: tokens.colors.accent,
    strokeWidth: 1.5,
    strokeDasharray: '6 3',
  },
  phaseLabel: {
    fontSize: 12,
    fontWeight: 700,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textPrimary,
  },
  taskLabel: {
    fontSize: 11,
    fontWeight: 400,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
  },
} as const;
}

export const ganttStyles = createGanttStyles();
