import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createBarcodeStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 24, right: 24, bottom: 40, left: 24 },
  lineColor: tokens.colors.series.blue,
  lineWidth: 1.5,
  minOpacity: 0.2,
  maxOpacity: 0.9,
  axisLabel: {
    fill: tokens.colors.textMuted,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
  baseline: {
    stroke: tokens.colors.border,
    strokeWidth: 1,
  },
  } as const;
}

export const barcodeStyles = createBarcodeStyles();

