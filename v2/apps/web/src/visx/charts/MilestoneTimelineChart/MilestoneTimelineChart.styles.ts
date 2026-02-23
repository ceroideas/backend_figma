import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createMilestoneTimelineStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 40, right: 24, bottom: 40, left: 24 },
  phaseColors: {
    Planning: tokens.colors.series.blue,
    Execution: tokens.colors.series.teal,
    Review: tokens.colors.series.amber,
    Launch: tokens.colors.series.emerald,
  } as Record<string, string>,
  phaseBand: {
    height: 28,
    opacity: 0.18,
    labelFontSize: 10,
    labelFontFamily: tokens.fonts.ui,
    labelFill: tokens.colors.textPrimary,
    labelFontWeight: 600 as const,
  },
  milestone: {
    completeFill: tokens.colors.series.blue,
    upcomingFill: 'transparent',
    upcomingStroke: tokens.colors.series.cyan,
    strokeWidth: 2,
    size: 7,
  },
  milestoneLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500 as const,
  },
  todayMarker: {
    stroke: tokens.colors.series.red,
    strokeWidth: 1.5,
    strokeDasharray: '4,3',
    labelFill: tokens.colors.series.red,
    labelFontSize: 9,
    labelFontFamily: tokens.fonts.ui,
    labelFontWeight: 600 as const,
  },
  timelineTrack: {
    stroke: tokens.colors.border,
    strokeWidth: 1,
  },
  } as const;
}

export const milestoneTimelineStyles = createMilestoneTimelineStyles();
