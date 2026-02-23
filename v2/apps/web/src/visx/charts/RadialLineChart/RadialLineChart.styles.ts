import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRadialLineStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,

  line: {
    stroke: tokens.colors.series.blue,
    strokeWidth: 2.5,
  },

  area: {
    fill: tokens.colors.series.blue,
    fillOpacity: 0.1,
  },

  concentricGuide: {
    stroke: tokens.colors.border,
    strokeOpacity: 0.3,
    fill: 'none',
  },

  spoke: {
    stroke: tokens.colors.border,
    strokeOpacity: 0.2,
  },

  monthLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500 as const,
  },

  tickLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
  },

  dot: {
    fill: tokens.colors.series.blue,
    stroke: tokens.colors.surface,
    strokeWidth: 1.5,
    radius: 3,
    hoverRadius: 5,
  },
} as const;
}

export const radialLineStyles = createRadialLineStyles();
