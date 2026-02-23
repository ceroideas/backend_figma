import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSmallMultiplesStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: {
    top: 12,
    right: 12,
    bottom: 12,
    left: 12,
  },
  grid: {
    rows: 3,
    cols: 3,
    gap: 6,
  },
  line: {
    stroke: tokens.colors.series.blue,
    strokeWidth: 1.5,
  },
  area: {
    fill: tokens.colors.series.blue,
    opacity: 0.08,
  },
  cell: {
    border: tokens.colors.border,
    borderWidth: 0.5,
    background: tokens.colors.surface,
    padding: {
      top: 18,
      right: 6,
      bottom: 4,
      left: 6,
    },
  },
  categoryLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 10,
    fontWeight: 600,
    fontFamily: tokens.fonts.ui,
  },
  axisLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 8,
    fontFamily: tokens.fonts.ui,
  },
  cellGrid: {
    stroke: tokens.colors.borderLight,
    strokeOpacity: 0.6,
  },
} as const;
}

export const smallMultiplesStyles = createSmallMultiplesStyles();
