import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSunburstStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  departmentColors: {
    Engineering: tokens.colors.series.blue,
    Product: tokens.colors.series.teal,
    Sales: tokens.colors.series.green,
    Operations: tokens.colors.series.amber,
  } as Record<string, string>,
  // Opacity for each level (root=0, dept=1, team=2, leaf=3)
  levelOpacity: [1, 0.9, 0.7, 0.5],
  centerText: {
    fill: tokens.colors.textPrimary,
    fontSize: 16,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  centerSub: {
    fill: tokens.colors.textSecondary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
  arcStroke: tokens.colors.surface,
  arcStrokeWidth: 2,
} as const;
}

export const sunburstStyles = createSunburstStyles();
