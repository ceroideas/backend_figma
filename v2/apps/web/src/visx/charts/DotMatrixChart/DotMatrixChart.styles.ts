import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createDotMatrixStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  categoryColors: [
    tokens.colors.series.emerald,  // Complete Recovery
    tokens.colors.series.teal,     // Partial Recovery
    tokens.colors.series.cyan,     // No Change
    tokens.colors.series.red,      // Adverse Effects
  ] as string[],
  dotGap: 3,
  grid: {
    cols: 10,
    rows: 10,
  },
  hoverScale: 1.3,
  titleLabel: {
    fill: tokens.colors.textPrimary,
    fontSize: 14,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  legendLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
} as const;
}

export const dotMatrixStyles = createDotMatrixStyles();
