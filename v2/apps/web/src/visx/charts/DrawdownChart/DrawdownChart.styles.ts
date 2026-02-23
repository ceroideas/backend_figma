import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createDrawdownStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { ...chartTheme.margin, left: 48, right: 24, top: 24, bottom: 40 },
    area: {
      fillColor: tokens.colors.series.red,
      fillOpacity: 0.25,
      lineColor: tokens.colors.series.red,
      lineWidth: 1.5,
    },
    maxZone: {
      fillColor: tokens.colors.series.red,
      fillOpacity: 0.45,
    },
    annotation: {
      dotColor: tokens.colors.negative,
      dotRadius: 5,
      labelColor: tokens.colors.textPrimary,
      labelBg: tokens.colors.surface,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
    },
    zeroLine: {
      stroke: tokens.colors.textMuted,
      strokeWidth: 1,
    },
  } as const;
}

export const drawdownStyles = createDrawdownStyles();
