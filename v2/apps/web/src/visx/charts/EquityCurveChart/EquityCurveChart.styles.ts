import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createEquityCurveStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { ...chartTheme.margin, left: 56, right: 48, top: 24, bottom: 40 },
    nav: {
      lineColor: tokens.colors.series.blue,
      lineWidth: 2,
      fillColor: tokens.colors.series.emerald,
      fillOpacity: 0.15,
      gradientFrom: tokens.colors.series.emerald,
      gradientTo: tokens.colors.series.emerald,
      gradientFromOpacity: 0.25,
      gradientToOpacity: 0.02,
    },
    drawdown: {
      fillColor: tokens.colors.series.red,
      fillOpacity: 0.2,
      lineColor: tokens.colors.series.red,
      lineWidth: 1.5,
    },
    divider: {
      stroke: tokens.colors.border,
      strokeWidth: 1,
    },
    label: {
      color: tokens.colors.textPrimary,
      mutedColor: tokens.colors.textMuted,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
    },
  } as const;
}

export const equityCurveStyles = createEquityCurveStyles();
