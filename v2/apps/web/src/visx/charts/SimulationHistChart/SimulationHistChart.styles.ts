import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSimulationHistStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 100, bottom: 44, left: 56 },
  bar: {
    fill: tokens.colors.series.blue,
    fillOpacity: 0.8,
    stroke: tokens.colors.series.blue,
    strokeOpacity: 0.3,
    strokeWidth: 0.5,
    borderRadius: 0,
  },
  confidenceBand: {
    fill: tokens.colors.series.blue,
    opacity: 0.08,
  },
  p5Line: {
    stroke: tokens.colors.series.red,
    strokeWidth: 1.5,
    strokeDasharray: '6,4',
  },
  p50Line: {
    stroke: tokens.colors.series.amber,
    strokeWidth: 1.5,
    strokeDasharray: '6,4',
  },
  p95Line: {
    stroke: tokens.colors.series.emerald,
    strokeWidth: 1.5,
    strokeDasharray: '6,4',
  },
  meanLine: {
    stroke: tokens.colors.series.teal,
    strokeWidth: 2,
    strokeDasharray: '4,3',
  },
  statsBox: {
    fill: tokens.colors.textPrimary,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    lineHeight: 15,
  },
  statLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
  },
  annotation: {
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  } as const;
}

export const simulationHistStyles = createSimulationHistStyles();
