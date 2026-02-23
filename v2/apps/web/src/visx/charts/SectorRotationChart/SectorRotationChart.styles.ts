import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSectorRotationStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 20, bottom: 44, left: 56 },
  quadrant: {
    leading: tokens.colors.series.emerald,   // top-right
    weakening: tokens.colors.series.amber,   // bottom-right
    lagging: tokens.colors.series.red,       // bottom-left
    improving: tokens.colors.series.teal,    // top-left
    bgOpacity: 0.06,
  },
  bubble: {
    fillOpacity: 0.7,
    strokeWidth: 1.5,
    strokeOpacity: 0.9,
    minRadius: 8,
    maxRadius: 30,
  },
  crosshair: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 1,
    strokeDasharray: '4,4',
  },
  sectorLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  quadrantLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
    opacity: 0.6,
  },
  } as const;
}

export const sectorRotationStyles = createSectorRotationStyles();
