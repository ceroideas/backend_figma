import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createPieStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  const seriesPalette = [
    tokens.colors.series.blue,
    tokens.colors.series.teal,
    tokens.colors.series.emerald,
    tokens.colors.series.amber,
    tokens.colors.series.violet,
    tokens.colors.series.orange,
  ];

  return {
    ...chartTheme,
    pie: {
      padAngle: 0.01,
      cornerRadius: 0,
    },
    sliceColors: seriesPalette,
    label: {
      fontSize: 12,
      fontFamily: tokens.fonts.ui,
      fill: tokens.colors.textPrimary,
      fontWeight: 600,
    },
    legend: {
      fontSize: 12,
      fontFamily: tokens.fonts.ui,
      itemSpacing: 16,
      dotSize: 10,
    },
  } as const;
}

export const seriesPalette = createPieStyles().sliceColors;
export const pieStyles = createPieStyles();
