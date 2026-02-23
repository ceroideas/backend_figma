import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createPerceptualMapStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,

  dot: {
    fill: tokens.colors.series.blue,
    r: 8,
    stroke: tokens.colors.surface,
    strokeWidth: 2,
    hoverStroke: tokens.colors.surface,
    hoverStrokeWidth: 3,
  },

  crosshair: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 1,
    strokeDasharray: '4 3',
  },

  brandLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
    offsetX: 12,
    offsetY: 4,
  },

  endpointLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  } as const;
}

export const perceptualMapStyles = createPerceptualMapStyles();

