import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createSourcesUsesStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 32, right: 20, bottom: 40, left: 56 },
    bar: {
      borderRadius: 0,
      opacity: 0.9,
    },
    debtColors: [
      tokens.colors.series.blue,
      tokens.colors.series.teal,
      tokens.colors.series.cyan,
      tokens.colors.series.violet,
    ],
    equityColors: [
      tokens.colors.series.emerald,
      tokens.colors.series.green,
    ],
    useColors: [
      tokens.colors.series.blue,
      tokens.colors.series.teal,
      tokens.colors.series.amber,
      tokens.colors.series.orange,
    ],
    label: {
      fontSize: 10,
      fontFamily: tokens.fonts.ui,
      color: tokens.colors.surface,
      valueColor: tokens.colors.textPrimary,
      headerColor: tokens.colors.textPrimary,
      headerFontSize: 13,
    },
    legend: {
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      textColor: tokens.colors.textSecondary,
      dotSize: 8,
      gap: 14,
    },
  } as const;
}

export const sourcesUsesStyles = createSourcesUsesStyles();
