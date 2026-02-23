import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createUnitEconomicsStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 32, right: 24, bottom: 48, left: 24 },
    ltvColor: tokens.colors.series.emerald,
    cacColor: tokens.colors.series.blue,
    segmentColors: [tokens.colors.series.emerald, tokens.colors.series.teal, tokens.colors.series.green] as string[],
    ratioColor: tokens.colors.series.amber,
    paybackColor: tokens.colors.series.orange,
    barWidth: 80,
    barRadius: 2,
    barOpacity: 0.9,
    label: {
      fill: tokens.colors.textPrimary,
      mutedFill: tokens.colors.textMuted,
      fontSize: 12,
      smallFontSize: 10,
      fontFamily: tokens.fonts.ui,
    },
    annotation: {
      fill: tokens.colors.textPrimary,
      fontSize: 28,
      fontFamily: tokens.fonts.ui,
      fontWeight: 700,
    },
    metricLabel: {
      fill: tokens.colors.textSecondary,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
    },
  } as const;
}

export const unitEconomicsStyles = createUnitEconomicsStyles();
