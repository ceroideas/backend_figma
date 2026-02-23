import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createNDRStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 32, right: 24, bottom: 40, left: 48 },
    layers: {
      grossRetention: {
        fill: tokens.colors.series.blue,
        opacity: 0.6,
      },
      expansion: {
        fill: tokens.colors.series.teal,
        opacity: 0.6,
      },
    },
    contraction: {
      fill: tokens.colors.series.red,
      opacity: 0.5,
    },
    ndrLine: {
      stroke: tokens.colors.series.emerald,
      strokeWidth: 2.5,
    },
    referenceLine: {
      stroke: tokens.colors.textMuted,
      strokeWidth: 1,
      strokeDasharray: '4,4',
    },
    annotation: {
      fill: tokens.colors.series.emerald,
      fontSize: 22,
      fontFamily: tokens.fonts.ui,
      fontWeight: 700,
    },
    annotationLabel: {
      fill: tokens.colors.textMuted,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
    },
    legend: {
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      color: tokens.colors.textPrimary,
      spacing: 16,
    },
  } as const;
}

export const ndrStyles = createNDRStyles();
