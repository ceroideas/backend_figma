import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSparklineGridStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: {
    top: 16,
    right: 16,
    bottom: 16,
    left: 16,
  },
  grid: {
    rows: 2,
    cols: 3,
    gap: 12,
  },
  cell: {
    padding: {
      top: 12,
      right: 12,
      bottom: 8,
      left: 12,
    },
    background: tokens.colors.surface,
    border: tokens.colors.border,
    borderWidth: 1,
  },
  label: {
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    color: tokens.colors.textSecondary,
    fontWeight: 500,
  },
  value: {
    fontSize: 18,
    fontFamily: tokens.fonts.ui,
    color: tokens.colors.textPrimary,
    fontWeight: 700,
  },
  sparkline: {
    strokeWidth: 1.5,
    areaOpacity: 0.1,
  },
  colors: {
    up: tokens.colors.series.emerald,
    down: tokens.colors.series.red,
  },
} as const;
}

export const sparklineGridStyles = createSparklineGridStyles();
