import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createIcicleStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  /** One color per top-level category */
  categoryColors: {
    Engineering: tokens.colors.series.blue,
    Sales: tokens.colors.series.teal,
    Marketing: tokens.colors.series.emerald,
    Operations: tokens.colors.series.amber,
  } as Record<string, string>,
  /** Lighter child colors: mix parent color toward white */
  childOpacity: 0.7,
  stroke: tokens.colors.surface,
  strokeWidth: 1,
  label: {
    fill: tokens.colors.textPrimary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  valueLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
  levelPadding: 2,
} as const;
}

export const icicleStyles = createIcicleStyles();
