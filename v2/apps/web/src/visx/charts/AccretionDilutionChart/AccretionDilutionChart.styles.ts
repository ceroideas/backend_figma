import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createAccretionDilutionStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  bar: {
    colors: {
      standaloneEPS: tokens.colors.series.blue,
      proFormaNoSynergies: tokens.colors.series.teal,
      proFormaWithSynergies: tokens.colors.series.emerald,
    } as Record<string, string>,
    accretiveColor: tokens.colors.series.emerald,
    dilutiveColor: tokens.colors.series.red,
    borderRadius: 0,
    innerPadding: 0.1,
  },
  referenceLine: {
    stroke: tokens.colors.series.blue,
    strokeWidth: 1.5,
    strokeDasharray: '6 3',
    labelFontSize: 10,
    labelFontFamily: tokens.fonts.ui,
    labelColor: tokens.colors.series.blue,
  },
  impactLabel: {
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600 as const,
  },
  legend: {
    itemGap: 16,
    dotSize: 8,
    fontSize: 11,
    fontFamily: tokens.fonts.ui,
    color: tokens.colors.textSecondary,
  },
  } as const;
}

export const accretionDilutionStyles = createAccretionDilutionStyles();
