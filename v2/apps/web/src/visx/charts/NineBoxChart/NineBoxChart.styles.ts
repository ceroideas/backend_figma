import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export type ZoneColor = 'green' | 'amber' | 'red';

/** Returns zone color key based on grid position (perf 1-3, pot 1-3) */
export function getZoneColor(perf: number, pot: number): ZoneColor {
  if (perf === 3 && pot === 3) return 'green';
  if (perf + pot >= 5) return 'green';
  if (perf + pot <= 3) return 'red';
  return 'amber';
}

export function createNineBoxStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 32, right: 20, bottom: 56, left: 72 },

  zones: {
    green: { fill: tokens.colors.series.emerald, fillOpacity: 0.10 },
    amber: { fill: tokens.colors.series.amber, fillOpacity: 0.10 },
    red: { fill: tokens.colors.series.red, fillOpacity: 0.10 },
  },

  cellBorder: {
    stroke: tokens.colors.border,
    strokeWidth: 1,
  },

  bubble: {
    minRadius: 8,
    maxRadius: 28,
    stroke: tokens.colors.surface,
    strokeWidth: 2,
    opacity: 0.85,
  },

  bubbleColors: {
    green: tokens.colors.series.emerald,
    amber: tokens.colors.series.amber,
    red: tokens.colors.series.red,
  },

  zoneLabel: {
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fill: tokens.colors.textMuted,
    fontWeight: 600,
  },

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

  categoryLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  } as const;
}

export const nineBoxStyles = createNineBoxStyles();
