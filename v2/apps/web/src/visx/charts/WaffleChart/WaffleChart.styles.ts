import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createWaffleStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  categoryColors: [
    tokens.colors.series.blue,
    tokens.colors.series.teal,
    tokens.colors.series.emerald,
    tokens.colors.series.amber,
    tokens.colors.series.red,
  ] as string[],
  cellGap: 2,
  cellBorderRadius: 1,
  emptyCellColor: tokens.colors.borderLight,
  legendLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
} as const;
}

export const waffleStyles = createWaffleStyles();
