import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createDealTimelineStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 40, right: 24, bottom: 20, left: 140 },
  phaseColors: {
    analysis: tokens.colors.series.blue,
    regulatory: tokens.colors.series.amber,
    financial: tokens.colors.series.teal,
    integration: tokens.colors.series.emerald,
    governance: tokens.colors.series.violet,
    closing: tokens.colors.series.cyan,
  } as Record<string, string>,
  bar: {
    height: 20,
    opacity: 0.85,
    borderRadius: 0,
  },
  row: {
    spacing: 36,
  },
  milestone: {
    size: 7,
    fill: tokens.colors.series.red,
    stroke: tokens.colors.surface,
    strokeWidth: 1.5,
  },
  milestoneLabel: {
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
    fontWeight: 500 as const,
  },
  todayLine: {
    stroke: tokens.colors.accent,
    strokeWidth: 1.5,
    strokeDasharray: '6 3',
  },
  workstreamLabel: {
    fontSize: 11,
    fontWeight: 500 as const,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textSecondary,
  },
  weekLabel: {
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textMuted,
  },
  } as const;
}

export const dealTimelineStyles = createDealTimelineStyles();
