import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createRadialBarStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  const seriesColors = [
    tokens.colors.series.blue,
    tokens.colors.series.teal,
    tokens.colors.series.cyan,
    tokens.colors.series.green,
    tokens.colors.series.emerald,
    tokens.colors.series.amber,
    tokens.colors.series.violet,
    tokens.colors.series.orange,
  ];

  return {
    ...chartTheme,

    innerRadius: 30,
    outerRadius: 0,

    arc: {
      colors: seriesColors,
      backgroundFill: tokens.colors.borderLight,
      backgroundOpacity: 0.3,
    },

    guideline: {
      stroke: tokens.colors.border,
      strokeOpacity: 0.4,
      strokeWidth: 1,
    },

    label: {
      fill: tokens.colors.textSecondary,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fontWeight: 500,
    },

    centerLabel: {
      fill: tokens.colors.textPrimary,
      fontSize: 13,
      fontFamily: tokens.fonts.ui,
      fontWeight: 600,
    },
  } as const;
}

export const radialBarStyles = createRadialBarStyles();
